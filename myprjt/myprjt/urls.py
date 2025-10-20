from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from myapp.serializers import MyTokenObtainPairSerializer
# We are removing direct imports for views here to ensure all app-specific
# API paths are handled via `myapp.urls` include.
# from myapp.views import MyProfileUpdateView, TeamLeadSummaryView, TeamLeadListView

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # All URLs from myapp.urls will be prefixed with 'api/'
    # This is the primary way all application API endpoints should be accessed.
    path('api/', include('myapp.urls')), 

    # Specific JWT Token URLs
    path('api/token/', MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Removed direct paths that might conflict or cause confusion.
    # E.g., /api/myprofile/update/, /api/teamlead/summary/ are now implicitly handled
    # by `myapp.urls` as long as they are defined there.
]
