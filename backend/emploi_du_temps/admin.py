from django.contrib import admin
from .models import Creneau

@admin.register(Creneau)
class CreneauAdmin(admin.ModelAdmin):
    list_display  = ['jour_libelle', 'heure_debut', 'heure_fin', 'matiere', 'classe', 'enseignant', 'salle', 'annee_scolaire']
    list_filter   = ['jour', 'classe', 'matiere', 'enseignant', 'annee_scolaire']
    search_fields = ['classe__nom', 'matiere__nom', 'enseignant__utilisateur__last_name', 'salle']
    autocomplete_fields = ['classe', 'enseignant', 'matiere', 'annee_scolaire']
    ordering = ['jour', 'heure_debut']

    @admin.display(description='Jour', ordering='jour')
    def jour_libelle(self, obj):
        return obj.get_jour_display()

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'classe',
            'enseignant__utilisateur',
            'matiere',
            'annee_scolaire',
        )
