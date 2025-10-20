from rest_framework import serializers
from .models import Staff_Profile, Task, Attendance, LeaveRequest, PerformanceReview, Report, HRRequest
from django.contrib.auth.hashers import make_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class Staff_Profile_szr(serializers.ModelSerializer):
    class Meta:
        model = Staff_Profile
        fields = [
            'id', 'username', 'name', 'email', 'phone',
            'position', 'role', 'join_date', 'password',
            'registered_by',
            'team_lead'
        ]
        read_only_fields = [
            'id',
            'username',
        ]
        extra_kwargs = {
            'password': {'write_only': True, 'required': False}
        }

    def validate_phone(self, value):
        if not value.isdigit() or len(value) < 10:
            raise serializers.ValidationError("Phone number must contain only digits and be at least 10 digits long.")
        return value

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = Staff_Profile(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        if password:
            instance.set_password(password)
        updated_instance = super().update(instance, validated_data)
        return updated_instance
        
class SimpleStaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff_Profile
        fields = ['id', 'name', 'position', 'username', 'role'] 
        
class Task_szr(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(source='assigned_to.name', read_only=True)
    assigned_to_position = serializers.CharField(source='assigned_to.position', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.name', read_only=True)

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'assigned_to', 'assigned_to_name', 
                  'assigned_to_position', 'assigned_by', 'assigned_by_name', 
                  'assigned_date', 'due_date', 'status']
        extra_kwargs = {
            'assigned_to': {'required': False, 'allow_null': True},
            'assigned_by': {'required': False, 'allow_null': True},
        }

class NestedTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'title', 'status', 'due_date']

class StaffMemberDetailedSerializer(serializers.ModelSerializer):
    tasks_assigned_by_this_lead = serializers.SerializerMethodField() 

    class Meta:
        model = Staff_Profile
        fields = ['id', 'name', 'username', 'position', 'role', 'tasks_assigned_by_this_lead']

    def get_tasks_assigned_by_this_lead(self, obj):
        team_lead_instance = self.context.get('team_lead_instance')
        if team_lead_instance:
            tasks = Task.objects.filter(assigned_to=obj, assigned_by=team_lead_instance).order_by('-assigned_date')
            return NestedTaskSerializer(tasks, many=True).data
        return []

class TeamLeadWithStaffSerializer(serializers.ModelSerializer):
    staff_under_team_lead = serializers.SerializerMethodField() 
    staff_count = serializers.SerializerMethodField()

    class Meta:
        model = Staff_Profile
        fields = ['id', 'name', 'username', 'email', 'position', 'staff_count', 'staff_under_team_lead']

    def get_staff_under_team_lead(self, obj):
        staff_members = Staff_Profile.objects.filter(team_lead=obj).order_by('name')
        return StaffMemberDetailedSerializer(staff_members, many=True, context={'team_lead_instance': obj}).data

    def get_staff_count(self, obj):
        return Staff_Profile.objects.filter(team_lead=obj).count()

        
class StaffTaskSerializer(serializers.ModelSerializer):
    assigned_by_name = serializers.CharField(source='assigned_by.name', read_only=True)

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'assigned_date', 'due_date', 'status', 'assigned_by_name']
        read_only_fields = ['title', 'description', 'assigned_date', 'due_date', 'assigned_by_name']
        
class Attendance_szr(serializers.ModelSerializer):
    class Meta:
        model = Attendance
        fields = '__all__'
class LeaveRequest_szr(serializers.ModelSerializer):
    staff_name = serializers.CharField(source='staff.name', read_only=True)

    class Meta:
        model = LeaveRequest
        fields = '__all__'
        extra_kwargs = {
            'staff': {'read_only': True}
        }

class PerformanceReview_szr(serializers.ModelSerializer):
    staff_name = serializers.CharField(source='staff.name', read_only=True)
    reviewed_by_name = serializers.CharField(source='reviewed_by.name', read_only=True)
    
    # Explicitly define feedback as CharField with custom error messages
    feedback = serializers.CharField(
        error_messages={
            'required': 'This field is required and cannot be empty.',
            'blank': 'This field cannot be blank.',
            'null': 'This field cannot be null.'
        }
    )

    class Meta:
        model = PerformanceReview
        fields = '__all__'
        read_only_fields = ['id', 'date', 'reviewed_by', 'reviewed_by_name']
        extra_kwargs = {
            'staff': {'write_only': True, 'required': True},
            # Remove 'feedback': {'required': True} from here, as it's handled by serializers.CharField
        }

    # Custom validation for feedback with robust type handling
    def validate_feedback(self, value):
        # Print the received value and its type in your Django console
        print(f"DEBUG: PerformanceReview_szr - Received feedback value: {value}, type: {type(value)}")

        # If it's a list (which it shouldn't be, but we're being defensive)
        if isinstance(value, list):
            if len(value) == 1 and isinstance(value[0], str):
                value = value[0] # Extract the string from the list
                print(f"DEBUG: PerformanceReview_szr - Converted list to string: '{value}'")
            else:
                raise serializers.ValidationError("Feedback must be a string, not an array or a complex list.")
        
        # Now that we've ensured it's not a list (or converted it), check if it's a string
        if not isinstance(value, str):
            raise serializers.ValidationError("Feedback must be a string.")
            
        # Finally, check if it's empty after stripping whitespace
        if not value.strip():
            raise serializers.ValidationError("This field is required and cannot be blank.")
        
        return value

class ReportSerializer(serializers.ModelSerializer):
    submitted_by_name = serializers.CharField(source='submitted_by.name', read_only=True)
    submitted_by_role = serializers.CharField(source='submitted_by.role', read_only=True)

    class Meta:
        model = Report
        fields = '__all__'
        read_only_fields = ['id', 'submitted_on', 'submitted_by', 'submitted_by_name', 'submitted_by_role']
        
class HRRequestSerializer(serializers.ModelSerializer):
    requested_by_name = serializers.CharField(source='requested_by.name', read_only=True)

    class Meta:
        model = HRRequest
        fields = ['id', 'title', 'description', 'requested_by', 'requested_by_name', 'requested_on', 'status']
        read_only_fields = ['id', 'requested_on', 'requested_by_name']
        extra_kwargs = {
            'requested_by': {'write_only': True, 'required': False}
        }

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        token['name'] = getattr(user, 'name', user.username)
        token['id'] = user.id
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['id'] = self.user.id
        data['username'] = self.user.username
        data['name'] = getattr(self.user, 'name', self.user.username)
        data['role'] = self.user.role
        return data

class TeamLeadSummarySerializer(serializers.Serializer):
    total_staff = serializers.IntegerField()
    active_tasks = serializers.IntegerField()
    staff_on_leave_today = serializers.IntegerField()
