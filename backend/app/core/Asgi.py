import os
from django.core.asgi import get_asgi_application

# é para servidores ASGI (assíncronos, HTTP + WebSocket).

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
application = get_asgi_application()
