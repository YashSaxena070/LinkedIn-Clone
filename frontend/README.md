# LinkSphere Frontend

Production React + TypeScript frontend built for the `linkedInProject` Spring Boot microservices backend via `APIGateway`.

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS + shadcn/ui (Radix UI primitives)**
- **Redux Toolkit** (JWT auth session, user name hydration, liked post cache, network action history)
- **TanStack Query** (API caching, optimistic like/unlike updates, aggregated feed & 2nd-degree graph queries)
- **React Router v6** (protected & guest-only routes)
- **Axios** (centralized Gateway client, Bearer token interceptor, 401/JWT expiration handling, `ApiError` parser)
- **React Hook Form + Zod** (form validation)
- **Lucide React + Sonner** (icons & toast notifications)

## Backend-to-Frontend Route Mapping

All requests target Spring Cloud `APIGateway` (`VITE_API_BASE_URL`, defaulting to `/api/v1` with Vite dev proxy forwarding `/api` to `http://localhost:8080`):

| Frontend Feature | Gateway Endpoint | Downstream Service |
|---|---|---|
| Sign Up | `POST /api/v1/users/auth/signup` | `userService` (`UserController`) |
| Sign In (JWT) | `POST /api/v1/users/auth/login` | `userService` (`UserController`) |
| Create Post (text + image) | `POST /api/v1/posts/core` (`multipart/form-data`) | `postsService` -> `uploader-service` |
| Get Post by ID | `GET /api/v1/posts/core/{postId}` | `postsService` (`PostController`) |
| Get User Posts | `GET /api/v1/posts/core/users/{userId}/allPosts` | `postsService` (`PostController`) |
| Like / Unlike Post | `POST` & `DELETE /api/v1/posts/likes/{postId}` | `postsService` (`PostLikesController`) |
| 1st-Degree Connections & 2nd-Degree Discovery | `GET /api/v1/connections/core/{userId}/first-degree` | `ConnectionsService` (`ConnectionsController`) |
| Send / Accept / Reject Request | `POST /api/v1/connections/core/{request\|accept\|reject}/{userId}` | `ConnectionsService` (`ConnectionsController`) |

### Backend Limitations Observed
- `notification-service` consumes Kafka topics (`post_created_topic`, `post_liked_topic`) into PostgreSQL and does not expose REST or WebSocket endpoints yet.
- `userService` exposes `signup` and `login` with `{ id, name, email }`; profile editing, user search, forgot-password, comments, reposts, messaging, and jobs do not exist in the backend and are not mocked.
- `PostDto` currently exposes `{ id, content, userId, createdAt }`; `PostCard` safely renders `imageUrl` if added to `PostDto` later.

## Running Locally

1. Start the backend infrastructure (`DiscoverServer`, `APIGateway` on `:8080`, `userService`, `postsService`, `ConnectionsService`, `uploader-service`, Postgres, Neo4j, Kafka).
2. Configure `.env` (already created from `.env.example`):
   ```env
   VITE_API_BASE_URL=/api/v1
   VITE_API_GATEWAY_TARGET=http://localhost:8080
   ```
3. Install dependencies & run the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

