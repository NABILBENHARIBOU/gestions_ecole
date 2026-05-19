from django.contrib import admin
from .models import SeancePresence, Presence

@admin.register(SeancePresence)
class SeancePresenceAdmin(admin.ModelAdmin):
    list_display = ['date', 'classe', 'matiere', 'enseignant', 'heure_debut', 'heure_fin', 'total_presents', 'total_absents']
    list_filter  = ['date', 'classe', 'matiere', 'enseignant']
    search_fields = ['classe__nom', 'matiere__nom', 'enseignant__utilisateur__last_name']
    autocomplete_fields = ['classe', 'enseignant', 'matiere']
    date_hierarchy = 'date'
    ordering = ['-date', '-heure_debut']

    @admin.display(description='Presents')
    def total_presents(self, obj):
        return obj.presences.filter(statut='present').count()

    @admin.display(description='Absents')
    def total_absents(self, obj):
        return obj.presences.filter(statut='absent').count()

@admin.register(Presence)
class PresenceAdmin(admin.ModelAdmin):
    list_display  = ['eleve', 'classe', 'date', 'matiere', 'statut', 'remarque']
    list_filter   = ['statut', 'seance__date', 'seance__classe', 'seance__matiere']
    search_fields = [
        'eleve__matricule',
        'eleve__utilisateur__first_name',
        'eleve__utilisateur__last_name',
        'remarque',
    ]
    autocomplete_fields = ['seance', 'eleve']
    ordering = ['-seance__date', 'eleve__utilisateur__last_name']

    @admin.display(description='Classe', ordering='seance__classe')
    def classe(self, obj):
        return obj.seance.classe

    @admin.display(description='Date', ordering='seance__date')
    def date(self, obj):
        return obj.seance.date

    @admin.display(description='Matiere', ordering='seance__matiere')
    def matiere(self, obj):
        return obj.seance.matiere

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'eleve__utilisateur',
            'seance__classe',
            'seance__matiere',
        )
