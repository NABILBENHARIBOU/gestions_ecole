"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include

from .admin_dashboard import configure_admin_dashboard

configure_admin_dashboard()

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/',       include('authentification.urls')),
    path('api/eleves/',   include('eleves.urls')),
    path('api/enseignants/',   include('enseignants.urls')),
    path('api/emploi_du_temps/',  include('emploi_du_temps.urls')),
    path('api/notes/',     include('notes.urls')),
    path('api/paiements/',   include('paiements.urls')),
    path('api/presences/', include('presences.urls')),
    
]
