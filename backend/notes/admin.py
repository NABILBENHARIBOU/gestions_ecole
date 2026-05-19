from django.contrib import admin
from .models import Evaluation, Note

@admin.register(Evaluation)
class EvaluationAdmin(admin.ModelAdmin):
    list_display = ['nom', 'type_eval', 'matiere', 'classe', 'date', 'note_max', 'coefficient', 'nombre_notes']
    list_filter  = ['type_eval', 'matiere', 'classe', 'annee_scolaire', 'date']
    search_fields = ['nom', 'matiere__nom', 'classe__nom']
    autocomplete_fields = ['matiere', 'classe', 'annee_scolaire', 'cree_par']
    date_hierarchy = 'date'
    ordering = ['-date', 'classe', 'matiere']

    @admin.display(description='Notes saisies')
    def nombre_notes(self, obj):
        return obj.notes.count()

@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display  = ['eleve', 'classe', 'evaluation', 'matiere', 'valeur', 'note_le']
    list_filter   = ['evaluation__matiere', 'evaluation__classe', 'evaluation__type_eval', 'note_le']
    search_fields = [
        'eleve__matricule',
        'eleve__utilisateur__first_name',
        'eleve__utilisateur__last_name',
        'evaluation__nom',
    ]
    autocomplete_fields = ['eleve', 'evaluation']
    date_hierarchy = 'note_le'
    ordering = ['-note_le']

    @admin.display(description='Classe', ordering='eleve__classe')
    def classe(self, obj):
        return obj.eleve.classe

    @admin.display(description='Matiere', ordering='evaluation__matiere')
    def matiere(self, obj):
        return obj.evaluation.matiere

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'eleve__utilisateur',
            'eleve__classe',
            'evaluation__matiere',
            'evaluation__classe',
        )
