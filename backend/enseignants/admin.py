from django.contrib import admin
from .models import Matiere, Enseignant, Cours

@admin.register(Matiere)
class MatiereAdmin(admin.ModelAdmin):
    list_display  = ['nom', 'code', 'coefficient', 'nombre_enseignants']
    search_fields = ['nom', 'code']
    ordering = ['nom']

    @admin.display(description='Enseignants')
    def nombre_enseignants(self, obj):
        return obj.enseignants.count()

@admin.register(Enseignant)
class EnseignantAdmin(admin.ModelAdmin):
    list_display      = ['matricule', 'nom_complet', 'specialite', 'liste_matieres', 'date_embauche']
    list_filter       = ['matieres', 'date_embauche']
    search_fields     = ['matricule', 'utilisateur__first_name', 'utilisateur__last_name', 'specialite']
    autocomplete_fields = ['utilisateur']
    filter_horizontal = ['matieres']
    date_hierarchy = 'date_embauche'
    ordering = ['utilisateur__last_name', 'utilisateur__first_name']

    @admin.display(description='Nom complet', ordering='utilisateur__last_name')
    def nom_complet(self, obj):
        return obj.utilisateur.get_full_name() or obj.utilisateur.username

    @admin.display(description='Matieres')
    def liste_matieres(self, obj):
        return ', '.join(obj.matieres.values_list('nom', flat=True)) or '-'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('utilisateur').prefetch_related('matieres')

@admin.register(Cours)
class CoursAdmin(admin.ModelAdmin):
    list_display  = ['titre', 'matiere', 'enseignant', 'classe', 'date', 'heure_debut', 'heure_fin', 'duree', 'statut']
    list_filter   = ['statut', 'matiere', 'classe', 'annee_scolaire', 'date']
    search_fields = ['titre', 'matiere__nom', 'enseignant__utilisateur__last_name', 'classe__nom']
    autocomplete_fields = ['matiere', 'enseignant', 'classe', 'annee_scolaire']
    readonly_fields = ['created_at', 'updated_at', 'duree']
    date_hierarchy = 'date'
    ordering      = ['date', 'heure_debut']

    @admin.display(description='Duree')
    def duree(self, obj):
        return f'{obj.duree_minutes} min'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'matiere',
            'enseignant__utilisateur',
            'classe',
            'annee_scolaire',
        )
