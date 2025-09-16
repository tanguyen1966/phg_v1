from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, BiometricSettingsSerializer
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

class BiometricViewSet(viewsets.ViewSet):
    """
    ViewSet for handling biometric authentication
    """
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def enable(self, request):
        """Enable biometric authentication for the user"""
        try:
            user = request.user
            serializer = BiometricSettingsSerializer(data=request.data)
            
            if serializer.is_valid():
                device_id = serializer.validated_data.get('device_id')
                
                # Update user's biometric settings
                user.biometric_enabled = True
                user.biometric_device_id = device_id
                user.save()
                
                return Response({
                    'status': 'success',
                    'message': 'Biometric authentication enabled',
                    'biometric_enabled': True,
                    'device_id': device_id
                }, status=status.HTTP_200_OK)
            
            return Response({
                'status': 'error',
                'message': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def disable(self, request):
        """Disable biometric authentication for the user"""
        try:
            user = request.user
            user.biometric_enabled = False
            user.biometric_device_id = None
            user.save()
            
            return Response({
                'status': 'success',
                'message': 'Biometric authentication disabled',
                'biometric_enabled': False
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def login(self, request):
        """Handle biometric login"""
        try:
            username = request.data.get('username')
            device_id = request.data.get('device_id')
            
            if not username or not device_id:
                return Response({
                    'status': 'error',
                    'message': 'Username and device_id are required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                user = User.objects.get(
                    username=username,
                    biometric_enabled=True,
                    biometric_device_id=device_id
                )
            except User.DoesNotExist:
                return Response({
                    'status': 'error',
                    'message': 'Invalid biometric credentials'
                }, status=status.HTTP_401_UNAUTHORIZED)
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'status': 'success',
                'message': 'Login successful',
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                },
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def status(self, request):
        """Get user's biometric authentication status"""
        try:
            user = request.user
            return Response({
                'status': 'success',
                'biometric_enabled': user.biometric_enabled,
                'device_id': user.biometric_device_id
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR) 