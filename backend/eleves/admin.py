from django.contrib import admin
from .models import Eleve, Classe, AnneeScolaire

@admin.register(AnneeScolaire)
class AnneeScolaireAdmin(admin.ModelAdmin):
    list_display = ['nom', 'date_debut', 'date_fin', 'active', 'nombre_classes']
    list_filter = ['active']
    search_fields = ['nom']
    ordering = ['-date_debut']

    @admin.display(description='Classes')
    def nombre_classes(self, obj):
        return obj.classes.count()

@admin.register(Classe)
class ClasseAdmin(admin.ModelAdmin):
    list_display  = ['nom', 'niveau', 'annee_scolaire', 'capacite', 'effectif', 'places_restantes']
    list_filter   = ['niveau', 'annee_scolaire']
    search_fields = ['nom', 'niveau']
    ordering = ['annee_scolaire', 'niveau', 'nom']

    @admin.display(description='Effectif')
    def effectif(self, obj):
        return obj.eleves.count()

    @admin.display(description='Places restantes')
    def places_restantes(self, obj):
        return max(obj.capacite - obj.eleves.count(), 0)

@admin.register(Eleve)
class EleveAdmin(admin.ModelAdmin):
    list_display  = ['matricule', 'nom_complet', 'classe', 'genre', 'contact_parent', 'inscrit_le']
    list_filter   = ['classe__annee_scolaire', 'classe', 'genre', 'inscrit_le']
    search_fields = [
        'matricule',
        'utilisateur__first_name',
        'utilisateur__last_name',
        'nom_parent',
        'tel_parent',
        'email_parent',
    ]
    autocomplete_fields = ['utilisateur', 'classe']
    date_hierarchy = 'inscrit_le'
    ordering = ['classe', 'utilisateur__last_name', 'utilisateur__first_name']
    readonly_fields = ['inscrit_le']

    @admin.display(description='Nom complet', ordering='utilisateur__last_name')
    def nom_complet(self, obj):
        return obj.utilisateur.get_full_name() or obj.utilisateur.username

    @admin.display(description='Parent')
    def contact_parent(self, obj):
        if obj.nom_parent and obj.tel_parent:
            return f'{obj.nom_parent} - {obj.tel_parent}'
        return obj.nom_parent or obj.tel_parent or '-'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('utilisateur', 'classe', 'classe__annee_scolaire')
