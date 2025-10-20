from .serializers import *
from .models import Staff_Profile, Task, Attendance, LeaveRequest, PerformanceReview, Report, HRRequest
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework import status # Ensure status is imported from rest_framework
from .permissions import IsStaffUser, IsAdminOrHR, IsHRUser, IsTeamLeadUser,IsAdminUser, IsAssignedStaffOnly, IsTeamLeadOrAdmin, IsManagementUser
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import api_view, permission_classes # Import api_view
from rest_framework.filters import SearchFilter 
from django_filters.rest_framework import DjangoFilterBackend 
from datetime import date
from django.db.models import Count, Q


class TeamOverviewListView(generics.ListAPIView):
    serializer_class = TeamLeadWithStaffSerializer
    permission_classes = [IsAuthenticated, IsManagementUser]

    def get_queryset(self):
        return Staff_Profile.objects.filter(role='teamlead').order_by('name')

class StaffCreateView(generics.CreateAPIView):
    queryset = Staff_Profile.objects.all()
    serializer_class = Staff_Profile_szr
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Registration successful",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            "error": "Registration failed",
            "details": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        token_serializer = TokenObtainPairSerializer(data={
            'username': username,
            'password': password
        })

        try:
            token_serializer.is_valid(raise_exception=True)
            user = token_serializer.user

        except Exception as e:
            return Response(
                {"detail": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        return Response({
            "message": "Login successful",
            "id": user.id,
            "username": user.username,
            "name": user.name,
            "role": user.role,
            "access": token_serializer.validated_data["access"],
            "refresh": token_serializer.validated_data["refresh"]
        }, status=status.HTTP_200_OK)

class StaffDetailsView(generics.ListAPIView): # Changed from APIView to ListAPIView in previous turn
    queryset = Staff_Profile.objects.all().order_by('name') 
    serializer_class = Staff_Profile_szr
    permission_classes = [IsAuthenticated, IsAdminUser] 

    filter_backends = [SearchFilter, DjangoFilterBackend]
    search_fields = ['name', 'username', 'email', 'phone', 'position'] 
    filterset_fields = ['role', 'position'] 

    def get_queryset(self):
        # Get the initial queryset (all staff, ordered by name)
        queryset = super().get_queryset()

        # Apply filtering and searching from the URL parameters
        # DjangoFilterBackend and SearchFilter automatically apply their logic
        # based on the filter_backends and filterset_fields/search_fields defined.
        
        # DEBUG: Print the queryset after filtering is applied by DRF
        print(f"DEBUG (StaffDetailsView Backend): Filtered queryset: {queryset.query}")
        print(f"DEBUG (StaffDetailsView Backend): Count of filtered results: {queryset.count()}")
        
        # Also, print the actual objects in the queryset (for small sets)
        # Be careful with this on large datasets as it fetches all data
        # for staff_member in queryset:
        #    print(f"  - {staff_member.name} ({staff_member.role})")
        
        return queryset
    
class StaffDetailDeleteView(generics.RetrieveDestroyAPIView):
    queryset = Staff_Profile.objects.all()
    serializer_class = Staff_Profile_szr
    permission_classes = [IsAuthenticated, IsAdminUser]
    
class StaffUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Staff_Profile.objects.all()
    serializer_class = Staff_Profile_szr
    permission_classes = [IsAuthenticated, IsAdminUser] 

class TaskListCreateView(generics.ListCreateAPIView):
    queryset = Task.objects.all().order_by('-assigned_date')
    serializer_class = Task_szr
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        team_lead_profile = self.request.user
        serializer.save(assigned_by=team_lead_profile)

class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Task.objects.all()
    serializer_class = Task_szr
    permission_classes = [IsAuthenticated]
    def get_serializer_class(self):
        if self.request.method == 'PATCH':
            return StaffTaskSerializer
        return self.serializer_class

    def perform_update(self, serializer):
        if self.request.user != serializer.instance.assigned_to:
            raise status.HTTP_403_FORBIDDEN("You do not have permission to update this task.")
        serializer.save()

class StaffTaskList(generics.ListAPIView):
    serializer_class = StaffTaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(assigned_to=self.request.user).order_by('due_date')

class StaffListForTaskAssignment(generics.ListAPIView):
    queryset = Staff_Profile.objects.all().order_by('name')
    serializer_class = SimpleStaffSerializer 
    permission_classes = [IsAuthenticated]
    filter_backends = [SearchFilter, DjangoFilterBackend]
    search_fields = ['name', 'username'] 
    filterset_fields = ['position'] 
class LeaveRequestCreateView(generics.CreateAPIView):
    queryset = LeaveRequest.objects.all()
    serializer_class = LeaveRequest_szr
    permission_classes = [IsAuthenticated, IsStaffUser]

    def perform_create(self, serializer):
        serializer.save(staff=self.request.user)
class LeaveRequestListView(generics.ListAPIView):
    queryset = LeaveRequest.objects.all().order_by('-applied_on')
    serializer_class = LeaveRequest_szr
    permission_classes = [IsAuthenticated, IsAdminOrHR]

class LeaveRequestDetailView(generics.RetrieveUpdateAPIView):
    queryset = LeaveRequest.objects.all()
    serializer_class = LeaveRequest_szr
    permission_classes = [IsAuthenticated, IsAdminOrHR]

    def perform_update(self, serializer):
        current_status = serializer.instance.status
        new_status = serializer.validated_data.get('status', current_status)
        serializer.save()
        
class StaffLeaveRequestListView(generics.ListAPIView):
    serializer_class = LeaveRequest_szr
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get_queryset(self):
        return LeaveRequest.objects.filter(staff=self.request.user).order_by('-applied_on')
        
class MyProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = Staff_Profile.objects.get(username=request.user.username)
            serializer = Staff_Profile_szr(profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Staff_Profile.DoesNotExist:
            return Response({"error": "Profile not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
class MyProfileUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        user_profile = request.user
        serializer = Staff_Profile_szr(user_profile, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PerformanceReviewCreateListView(generics.ListCreateAPIView):
    queryset = PerformanceReview.objects.all().order_by('-date', '-id')
    serializer_class = PerformanceReview_szr
    permission_classes = [IsAuthenticated, IsHRUser]

    def perform_create(self, serializer):
        serializer.save(reviewed_by=self.request.user)

class StaffPerformanceReviewListView(generics.ListAPIView):
    serializer_class = PerformanceReview_szr
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get_queryset(self):
        return PerformanceReview.objects.filter(staff=self.request.user).order_by('-date')
    
class TeamLeadAssignedTasksView(generics.ListAPIView):
    queryset = Task.objects.all().order_by('-assigned_date', '-id')
    serializer_class = Task_szr
    permission_classes = [IsAuthenticated, IsTeamLeadUser]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['status']
    search_fields = ['assigned_to__name', 'title']

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role == 'teamlead':
            return Task.objects.filter(assigned_by=self.request.user).order_by('-assigned_date', '-id')
        return Task.objects.none()
        
class HRStaffListView(generics.ListAPIView):
    queryset = Staff_Profile.objects.all().order_by('name')
    serializer_class = Staff_Profile_szr
    permission_classes = [IsAuthenticated, IsHRUser]

class TeamLeadListView(generics.ListAPIView): 
    serializer_class = SimpleStaffSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Staff_Profile.objects.filter(role='teamlead')
    
@api_view(['POST']) 
def mark_attendance(request):
    staff_id = request.data.get('staff_id')
    attendance_status = request.data.get('status', 'Present') 

    try:
        staff = Staff_Profile.objects.get(id=staff_id)

        if Attendance.objects.filter(staff=staff, date=date.today()).exists():
            return Response({"message": "Already marked today"}, status=status.HTTP_400_BAD_REQUEST)

        Attendance.objects.create(staff=staff, status=attendance_status) 
        return Response({"message": "Attendance marked successfully!"}, status=status.HTTP_200_OK)
    except Staff_Profile.DoesNotExist:
        return Response({"error": "Invalid staff ID"}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsTeamLeadUser]) 
def team_lead_staff_performance_summary(request, staff_id):
    try:
        staff_member = Staff_Profile.objects.get(id=staff_id)
        
        tasks = Task.objects.filter(assigned_by=request.user, assigned_to=staff_member)

        total_tasks = tasks.count()

        if total_tasks == 0:
            return Response({
                "staff_id": staff_id,
                "staff_name": staff_member.name,
                "total_tasks": 0,
                "completed_percentage": 0,
                "in_progress_percentage": 0,
                "pending_percentage": 0,
                "message": f"No tasks assigned by {request.user.name} to {staff_member.name} yet."
            }, status=status.HTTP_200_OK)

        completed_tasks = tasks.filter(status='completed').count()
        in_progress_tasks = tasks.filter(status='in_progress').count()
        pending_tasks = tasks.filter(status='pending').count()

        completed_percentage = (completed_tasks / total_tasks) * 100
        in_progress_percentage = (in_progress_tasks / total_tasks) * 100
        pending_percentage = (pending_tasks / total_tasks) * 100

        detailed_tasks_serializer = Task_szr(tasks, many=True)

        performance_data = {
            "staff_id": staff_id,
            "staff_name": staff_member.name,
            "total_tasks": total_tasks,
            "completed_count": completed_tasks,
            "in_progress_count": in_progress_tasks,
            "pending_count": pending_tasks,
            "completed_percentage": round(completed_percentage, 2),
            "in_progress_percentage": round(in_progress_percentage, 2),
            "pending_percentage": round(pending_percentage, 2),
            "detailed_tasks": detailed_tasks_serializer.data
        }

        return Response(performance_data, status=status.HTTP_200_OK)

    except Staff_Profile.DoesNotExist:
        return Response({"detail": "Staff member not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"detail": "An error occurred while calculating performance summary."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class TeamLeadReportCreateView(generics.CreateAPIView):
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated, IsTeamLeadUser]

    def perform_create(self, serializer):
        serializer.save(submitted_by=self.request.user)
    
class ReportListView(generics.ListAPIView):
    queryset = Report.objects.all().order_by('-submitted_on')
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated, IsManagementUser]

class ReportStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsManagementUser]
    def patch(self, request, pk):
        try:
            report = Report.objects.get(pk=pk)
        except Report.DoesNotExist:
            return Response({"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND) 
        
        status_value = request.data.get('status')
        if status_value in ['Approved', 'Rejected']:
            report.status = status_value
            report.save()
            serializer = ReportSerializer(report)
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response({"error": "Invalid status value."}, status=status.HTTP_400_BAD_REQUEST)
        
class ManagementHRRequestCreateView(generics.CreateAPIView):
    queryset = HRRequest.objects.all()
    serializer_class = HRRequestSerializer
    permission_classes = [IsAuthenticated, IsManagementUser]

    def perform_create(self, serializer):
        if isinstance(self.request.user, Staff_Profile):
            serializer.save(requested_by=self.request.user)
        else:
            raise serializers.ValidationError("Authenticated user is not a Staff_Profile instance.")

class HRRequestListView(generics.ListAPIView):
    queryset = HRRequest.objects.all().order_by('-requested_on') 
    serializer_class = HRRequestSerializer
    permission_classes = [IsAuthenticated, IsHRUser] 

class HRRequestDetailView(generics.RetrieveUpdateAPIView):
    queryset = HRRequest.objects.all()
    serializer_class = HRRequestSerializer
    permission_classes = [IsAuthenticated, IsHRUser]
    
class TeamLeadSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        team_lead = request.user 

        if team_lead.role != 'teamlead':
            return Response({"detail": "Access denied. Only Team Leads can view this summary."},
                            status=status.HTTP_403_FORBIDDEN)

        team_members = Staff_Profile.objects.filter(team_lead=team_lead)
        total_staff_count = team_members.count()
        team_member_ids = team_members.values_list('id', flat=True)

        active_tasks_count = Task.objects.filter(
            assigned_by=team_lead, 
            assigned_to__in=team_member_ids, 
            status__in=['pending', 'in_progress']
        ).count()

        today = date.today()
        staff_on_leave_today_count = LeaveRequest.objects.filter(
            staff__id__in=team_member_ids,
            start_date__lte=today,
            end_date__gte=today,
            status='approved'
        ).count()

        summary_data = {
            'total_staff': total_staff_count,
            'active_tasks': active_tasks_count,
            'staff_on_leave_today': staff_on_leave_today_count,
        }

        serializer = TeamLeadSummarySerializer(summary_data)
        return Response(serializer.data, status=status.HTTP_200_OK)
