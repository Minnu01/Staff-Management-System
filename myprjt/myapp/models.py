from django.db import models
from django.contrib.auth.hashers import make_password, check_password
import random
import string
# from django.contrib.auth.models import User # Not needed if using AbstractBaseUser
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager

class StaffProfileManager(BaseUserManager):
    def create_user(self, username, email, password=None, **extra_fields):
        if not username:
            raise ValueError('The Username field must be set')
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password) 
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True) 
        extra_fields.setdefault('role', 'admin') 

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(username, email, password, **extra_fields)


ROLE_CHOICES = [
    ('admin', 'Admin'),
    ('hr', 'HR'),
    ('management', 'Management'),
    ('teamlead', 'Team Lead'),
    ('staff', 'Staff'),
]

class Staff_Profile(AbstractBaseUser, PermissionsMixin):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    position = models.CharField(max_length=50)
    join_date = models.DateField()
    username = models.CharField(max_length=50, unique=True, blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    registered_by = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='registered_staff')
    # === CRITICAL FIX: ADDED team_lead field ===
    team_lead = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='team_members') 

    is_active = models.BooleanField(default=True) 
    is_staff = models.BooleanField(default=False) 
    is_superuser = models.BooleanField(default=False) 


    objects = StaffProfileManager() 

    USERNAME_FIELD = 'username' 
    REQUIRED_FIELDS = ['email', 'name', 'phone', 'position', 'join_date', 'role']


    def get_full_name(self):
        return self.name

    def get_short_name(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.username:
            base_username = ''.join(self.name.lower().split())
            random_suffix = ''.join(random.choices(string.digits, k=4))
            final_username = f"{base_username}{random_suffix}"

            while Staff_Profile.objects.filter(username=final_username).exists():
                random_suffix = ''.join(random.choices(string.digits, k=4))
                final_username = f"{base_username}{random_suffix}"

            self.username = final_username
            
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} - {self.position}"

    def has_perm(self, perm, obj=None):
        return self.is_superuser 

    def has_module_perms(self, app_label):
        return self.is_superuser 

class Task(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    assigned_to = models.ForeignKey(Staff_Profile, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    assigned_by = models.ForeignKey(Staff_Profile, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tasks')
    assigned_date = models.DateField(auto_now_add=True)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed')
    ], default='pending')

    def __str__(self):
        assigned_to_name = self.assigned_to.name if self.assigned_to else "Unassigned"
        return f"{self.title} -> {assigned_to_name}"
class Attendance(models.Model):
    staff = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE)
    date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=[
        ('present', 'Present'),
        ('absent', 'Absent'),
        ('leave', 'Leave')
    ])

    def __str__(self):
        return f"{self.staff.username} - {self.date} - {self.status}"
class LeaveRequest(models.Model):
    staff = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE)
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=15, choices=[
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected')
    ], default='pending')
    applied_on = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.staff.username} leave {self.start_date} to {self.end_date}"
    
class PerformanceReview(models.Model):
    staff = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE)
    reviewed_by = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE, related_name='reviews_given')
    date = models.DateField(auto_now_add=True)
    feedback = models.TextField()
    rating = models.IntegerField(default=1) 

    def __str__(self):
        return f"Review for {self.staff.username} by {self.reviewed_by.username}"



class Report(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    submitted_by = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE)
    submitted_on = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=[
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ], default='Pending')
    report_data = models.JSONField(default=dict, blank=True, null=True)

    def __str__(self):
        return f"{self.title} - {self.submitted_by.username} - {self.status}"
    
class HRRequest(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    requested_by = models.ForeignKey(Staff_Profile, on_delete=models.CASCADE, related_name='hr_requests_made')
    requested_on = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=[
        ('Pending', 'Pending'),
        ('Resolved', 'Resolved'),
        ('Rejected', 'Rejected'),
    ], default='Pending')

    def __str__(self):
        return f"Request from {self.requested_by.name} - {self.title} ({self.status})"

    class Meta:
        ordering = ['-requested_on']
