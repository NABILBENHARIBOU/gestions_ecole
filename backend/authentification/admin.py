from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Utilisateur

@admin.register(Utilisateur)
class UtilisateurAdmin(UserAdmin):
    list_display  = ['username', 'email', 'get_full_name', 'role', 'telephone', 'is_staff', 'is_active']
    list_filter   = ['role', 'is_staff', 'is_active', 'date_joined']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['role', 'last_name', 'first_name']
    date_hierarchy = 'date_joined'
    readonly_fields = ['cree_le', 'last_login', 'date_joined']
    fieldsets = UserAdmin.fieldsets + (
        ('Informations ecole', {'fields': ('role', 'telephone', 'avatar', 'cree_le')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Informations ecole', {'fields': ('role', 'telephone')}),
    )
