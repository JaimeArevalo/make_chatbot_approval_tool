# From the root of the project

```
docker build -t approval-tool .
```

# Test locally

```
docker run -p 8000:8000 approval-tool
```

# GCloud 

```
gcloud auth configure-docker us-central1-docker.pkg.dev
```

```
docker tag approval-tool:latest us-central1-docker.pkg.dev/disco-horizon-356318/learning-approval-images/approval-tool:latest
```

```
docker push us-central1-docker.pkg.dev/disco-horizon-356318/learning-approval-images/approval-tool:latest
```

