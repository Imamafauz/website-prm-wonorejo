FROM python:3.13-slim

COPY --from=ghcr.io/astral-sh/uv:0.9.15 /uv /uvx /bin/

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/app/.venv \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY . .
RUN SECRET_KEY=static-collection-build-only DEBUG=False uv run --no-sync python manage.py collectstatic --noinput \
    && useradd --create-home --uid 10001 app \
    && mkdir -p /app/media \
    && chown app:app /app/media

USER app

EXPOSE 8000
CMD ["sh", "-c", "if [ -z \"${SECRET_KEY:-}\" ]; then export SECRET_KEY=\"$(python -c 'import secrets; print(secrets.token_urlsafe(64))')\"; fi; uv run --no-sync python manage.py migrate && exec uv run --no-sync gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${GUNICORN_WORKERS:-3} --access-logfile - --error-logfile -"]
