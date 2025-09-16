from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    biometric_enabled = models.BooleanField(default=False)
    biometric_device_id = models.CharField(max_length=255, blank=True, null=True)
    
    class Meta:
        db_table = 'auth_user' 