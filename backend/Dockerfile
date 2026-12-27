FROM python:3.14-slim

# uv: pengelola paket yang dipakai proyek ini
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

ENV PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

# Pasang dependensi dulu (lapisan ini di-cache selama uv.lock tidak berubah)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# Salin kode aplikasi
COPY . .

# Kumpulkan file statis (nilai SECRET_KEY hanya untuk proses build ini)
RUN SECRET_KEY=hanya-untuk-build python manage.py collectstatic --noinput

# Jalankan sebagai user biasa, bukan root
RUN mkdir -p /app/media \
    && useradd --create-home appuser \
    && chown -R appuser /app
    
USER appuser

EXPOSE 8000
CMD ["sh", "-c", "python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2"]