from django.contrib import admin
from .models import Paiement, TypeFrais

@admin.register(TypeFrais)
class TypeFraisAdmin(admin.ModelAdmin):
    list_display = ['nom', 'montant', 'nombre_paiements']
    search_fields = ['nom']
    ordering = ['nom']

    @admin.display(description='Paiements')
    def nombre_paiements(self, obj):
        return obj.paiements.count()

@admin.register(Paiement)
class PaiementAdmin(admin.ModelAdmin):
    list_display  = ['numero_recu', 'eleve', 'type_frais', 'annee_scolaire', 'montant_du', 'montant_paye', 'reste_a_payer', 'statut', 'date_paiement']
    list_filter   = ['statut', 'annee_scolaire', 'type_frais', 'date_paiement']
    search_fields = [
        'numero_recu',
        'eleve__matricule',
        'eleve__utilisateur__first_name',
        'eleve__utilisateur__last_name',
    ]
    autocomplete_fields = ['eleve', 'type_frais', 'annee_scolaire']
    readonly_fields = ['numero_recu', 'cree_le', 'reste_a_payer']
    date_hierarchy = 'cree_le'
    ordering = ['-cree_le']

    @admin.display(description='Reste')
    def reste_a_payer(self, obj):
        return max(obj.montant_du - obj.montant_paye, 0)

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'eleve__utilisateur',
            'type_frais',
            'annee_scolaire',
        )
