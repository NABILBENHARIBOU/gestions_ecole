from .base import *

# Mode développement local
DEBUG = True

ALLOWED_HOSTS = ["127.0.0.1", "localhost", "127.0.0.1:8000"]

# Autoriser l'origine du front local (Vite) et permettre l'envoi de cookies
CORS_ALLOWED_ORIGINS = [
	"http://localhost:5173",
]
CORS_ALLOW_CREDENTIALS = True