# Local Kubernetes Deployment (`kind`)

Local Kind manifests adapted from `linkedInProject/k8s/` for running on Docker Desktop without modifying the original GKE manifests:

- `kind-config.yaml`: Maps host `localhost:8088` to `api-gateway` NodePort `30080` (avoids colliding with any local `APIGateway` running on `8080`).
- `01-databases.yaml`: Postgres (`user-db`, `posts-db`, `notification-db` using `postgres:16-alpine` + `standard` StorageClass) and Neo4j (`connections-db` tuned for local RAM).
- `02-kafka.yaml`: Single-broker KRaft Kafka (`confluentinc/confluent-local:7.5.0`).
- `03-services.yaml`: `user-service`, `posts-service`, `connections-service`, `notification-service`, `uploader-service`, and `api-gateway` (`imagePullPolicy: IfNotPresent` for local Jib images).

## Quick Commands

```powershell
# 1. Build Jib image tarballs (run in each service folder)
.\mvnw.cmd compile jib:buildTar -DskipTests

# 2. Create Kind cluster
kind create cluster --config D:\Project\Linkedin\deploy\k8s-local\kind-config.yaml

# 3. Load image archives directly into Kind
kind load image-archive D:\Project\Linkedin\linkedInProject\APIGateway\target\jib-image.tar --name linkedin-cluster
kind load image-archive D:\Project\Linkedin\linkedInProject\userService\target\jib-image.tar --name linkedin-cluster
kind load image-archive D:\Project\Linkedin\linkedInProject\postsService\target\jib-image.tar --name linkedin-cluster
kind load image-archive D:\Project\Linkedin\linkedInProject\ConnectionsService\target\jib-image.tar --name linkedin-cluster
kind load image-archive D:\Project\Linkedin\linkedInProject\notification-service\target\jib-image.tar --name linkedin-cluster
kind load image-archive D:\Project\Linkedin\linkedInProject\uploader-service\target\jib-image.tar --name linkedin-cluster

# 4. Apply manifests
kubectl apply -f D:\Project\Linkedin\deploy\k8s-local\01-databases.yaml
kubectl apply -f D:\Project\Linkedin\deploy\k8s-local\02-kafka.yaml
kubectl apply -f D:\Project\Linkedin\deploy\k8s-local\03-services.yaml
```
