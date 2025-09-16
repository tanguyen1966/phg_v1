from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 
                 'biometric_enabled', 'biometric_device_id')
        read_only_fields = ('biometric_enabled', 'biometric_device_id')

class BiometricSettingsSerializer(serializers.Serializer):
 