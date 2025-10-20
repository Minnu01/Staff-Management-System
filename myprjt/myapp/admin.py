from django.contrib import admin
from .models import *

# Register your models here.
admin.site.register(Staff_Profile)
admin.site.register(Task)
admin.site.register(Attendance)
admin.site.register(LeaveRequest)
admin.site.register(PerformanceReview)
admin.site.register(HRRequest)
admin.site.register(Report)