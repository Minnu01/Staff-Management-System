from django.urls import path
from .views import *

urlpatterns = [
    path('register/', StaffCreateView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('staffdetails/', StaffDetailsView.as_view(), name='staff-details'),
    path('staffdetails/<int:pk>/', StaffDetailDeleteView.as_view(), name='staff-detail-delete'),
    path('staffdetails/<int:pk>/update/', StaffUpdateView.as_view(), name='staff-update'),
    path('myprofile/', MyProfileView.as_view(), name='my_profile_cbv'), # Uses the class-based view
    path('myprofile/update/', MyProfileUpdateView.as_view(), name='my_profile_update_myapp'),
    path('my-tasks/', StaffTaskList.as_view(), name='my-tasks'),
    path('leave-requests/', LeaveRequestCreateView.as_view(), name='leave-request-create'),
    path('leave-requests/all/', LeaveRequestListView.as_view(), name='leave-request-list'),
    path('leave-requests/<int:pk>/', LeaveRequestDetailView.as_view(), name='leave-request-detail'),
    path('my-leave-requests/', StaffLeaveRequestListView.as_view(), name='my-leave-requests'),
    path('mark-attendance/', mark_attendance, name='mark-attendance'), # Uses the function-based view
    path('performance-reviews/', PerformanceReviewCreateListView.as_view(), name='performance-review-list-create'),
    path('my-performance/', StaffPerformanceReviewListView.as_view(), name='my-performance-reviews'),
    path('teamlead/assigned-tasks/', TeamLeadAssignedTasksView.as_view(), name='teamlead-assigned-tasks'),
    path('hr/staff-list/', HRStaffListView.as_view(), name='hr-staff-list'),
    path('teamlead/staff-performance/<int:staff_id>/', team_lead_staff_performance_summary, name='teamlead-staff-performance-summary'),
    path('teamlead/reports/submit/', TeamLeadReportCreateView.as_view(), name='teamlead-report-submit'),
    path('reports/', ReportListView.as_view(), name='report-list'), 
    path('reports/<int:pk>/status/', ReportStatusUpdateView.as_view(), name='report-status-update'),
    path('teams/overview/', TeamOverviewListView.as_view(), name='teams-overview'), 
    path('management/hr-requests/create/', ManagementHRRequestCreateView.as_view(), name='management-hr-request-create'), 
    path('hr/requests/', HRRequestListView.as_view(), name='hr-request-list'),
    path('hr/requests/<int:pk>/', HRRequestDetailView.as_view(), name='hr-request-detail'),
    path('teamlead/summary/', TeamLeadSummaryView.as_view(), name='teamlead_summary_myapp'),
    path('teamleads/', TeamLeadListView.as_view(), name='teamlead_list'),
    path('tasks/', TaskListCreateView.as_view(), name='task-list-create'), 
    path('staff-for-assignment/', StaffListForTaskAssignment.as_view(), name='staff-list-for-assignment'),
]
