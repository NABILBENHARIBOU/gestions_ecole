from django.contrib.auth.models import AbstractUser
from django.db import models

class Utilisateur(AbstractUser):
    class Role(models.TextChoices):
        ADMIN      = 'admin',      'Administrateur'
        ENSEIGNANT = 'enseignant', 'Enseignant'
        ELEVE      = 'eleve',      'Élève'
        PARENT     = 'parent',     'Parent'
        COMPTABLE  = 'comptable',  'Comptable'

    role       = models.CharField(max_length=20, choices=Role.choices, default=Role.ELEVE)
    telephone  = models.CharField(max_length=20, blank=True)
    avatar     = models.ImageField(upload_to='avatars/', blank=True, null=True)
    cree_le    = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'

    def __str__(self):
        return f'{self.get_full_name()} ({self.get_role_display()})'