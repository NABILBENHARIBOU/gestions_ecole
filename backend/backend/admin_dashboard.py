from datetime import date
from decimal import Decimal
from types import MethodType

from django.contrib import admin
from django.db.models import Sum


def _money(value):
    return value or Decimal("0")


def get_dashboard_context():
    from eleves.models import AnneeScolaire, Classe, Eleve
    from enseignants.models import Enseignant, Matiere
    from notes.models import Evaluation, Note
    from paiements.models import Paiement
    from presences.models import Presence, SeancePresence

    today = date.today()
    total_du = _money(Paiement.objects.aggregate(total=Sum("montant_du"))["total"])
    total_paye = _money(Paiement.objects.aggregate(total=Sum("montant_paye"))["total"])
    reste = total_du - total_paye
    presences_jour = Presence.objects.filter(seance__date=today)
    presents_jour = presences_jour.filter(statut="present").count()
    total_presences_jour = presences_jour.count()
    taux_presence = 0

    if total_presences_jour:
        taux_presence = round((presents_jour / total_presences_jour) * 100)

    return {
        "stats_cards": [
            {
                "label": "Eleves",
                "value": Eleve.objects.count(),
                "detail": f"{Classe.objects.count()} classes actives",
            },
            {
                "label": "Enseignants",
                "value": Enseignant.objects.count(),
                "detail": f"{Matiere.objects.count()} matieres configurees",
            },
            {
                "label": "Presence du jour",
                "value": f"{taux_presence}%",
                "detail": f"{presents_jour}/{total_presences_jour} presents saisis",
            },
            {
                "label": "Reste a payer",
                "value": f"{reste:,.0f} FCFA".replace(",", " "),
                "detail": f"{total_paye:,.0f} FCFA encaisses".replace(",", " "),
            },
        ],
        "quick_links": [
            {"label": "Ajouter un eleve", "url": "/admin/eleves/eleve/add/"},
            {"label": "Creer une classe", "url": "/admin/eleves/classe/add/"},
            {"label": "Saisir une presence", "url": "/admin/presences/presence/add/"},
            {"label": "Enregistrer un paiement", "url": "/admin/paiements/paiement/add/"},
        ],
        "admin_alerts": [
            {
                "label": "Paiements en attente",
                "value": Paiement.objects.filter(statut="en_attente").count(),
            },
            {
                "label": "Absences non excusees",
                "value": Presence.objects.filter(statut="absent").count(),
            },
            {
                "label": "Evaluations planifiees",
                "value": Evaluation.objects.count(),
            },
            {
                "label": "Notes saisies",
                "value": Note.objects.count(),
            },
            {
                "label": "Seances aujourd'hui",
                "value": SeancePresence.objects.filter(date=today).count(),
            },
            {
                "label": "Annee active",
                "value": AnneeScolaire.objects.filter(active=True).first() or "Non definie",
            },
        ],
    }


def configure_admin_dashboard(site=admin.site):
    site.site_header = "GSD"
    site.site_title = "Administration GSD"
    site.index_title = "Tableau de bord admin"
    site.index_template = "admin/school_index.html"

    def index(self, request, extra_context=None):
        context = get_dashboard_context()
        context.update(extra_context or {})
        return self.__class__.index(self, request, context)

    site.index = MethodType(index, site)
