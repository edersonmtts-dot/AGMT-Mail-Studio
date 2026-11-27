FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 DATA_DIR=/data
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m -u 10001 agmt && mkdir /data && chown agmt:agmt /data
COPY --chown=agmt:agmt app.py ./
COPY --chown=agmt:agmt public ./public
COPY --chown=agmt:agmt scripts ./scripts
COPY --chown=agmt:agmt tests ./tests
USER agmt
VOLUME /data
EXPOSE 8000
CMD ["gunicorn","--bind","0.0.0.0:8000","--workers","1","--threads","4","--timeout","600","--access-logfile","-","app:app"]
