# OrderFlow Deployment Commands

.PHONY: prod-up prod-down prod-logs local-up local-down

# Production
prod-up:
	docker-compose -f docker-compose.prod.yml up --build -d

prod-down:
	docker-compose -f docker-compose.prod.yml down

prod-logs:
	docker-compose -f docker-compose.prod.yml logs -f

# Local development (with hot reload)
local-up:
	docker-compose -f docker-compose-local.yml up --build

local-down:
	docker-compose -f docker-compose-local.yml down

# Frontend dev only
frontend-dev:
	docker-compose -f docker-compose.dev.yml up

# Start all user services
users-start:
	python start_user_services.py

users-stop:
	python start_user_services.py --stop
