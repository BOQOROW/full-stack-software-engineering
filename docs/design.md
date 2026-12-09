# Design Document

## 1. User Stories

1. As a visitor, I want to register and log in so that I can use the platform.
2. As a member, I want to browse and search communities so that I can find ones that interest me.
3. As a member, I want to create a community so that I can bring people together around a topic.
4. As a member, I want to join and leave a community so that I control what I follow.
5. As a member, I want to post in a community I belong to so that I can share with others.
6. As a member, I want to comment on posts so that I can join the discussion.
7. As a community owner, I want to promote members to moderators so that they can help manage the community.
8. As a moderator, I want to remove inappropriate posts so that the community stays healthy.
9. As a platform admin, I want to suspend a user or community so that I can enforce the rules.

## 2. Roles

**Platform level**
- **Admin**: manages all users and communities, can suspend any of them.
- **User**: a regular registered account; can create and join communities.

**Community level**
- **Owner**: created the community; full control, can assign moderators and delete the community.
- **Moderator**: can remove posts and comments and remove members.
- **Member**: can read, post and comment.

## 3. Entities

**User**
- id, name, email, passwordHash, role (admin | user), createdAt

**Community**
- id, name, description, type (public | private), createdAt

**Membership**
- id, userId, communityId, role (owner | moderator | member), joinedAt

**Post**
- id, communityId, authorId, title, content, createdAt

**Comment**
- id, postId, authorId, content, createdAt

## 4. API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/auth/register | Register a new user | Public |
| POST | /api/auth/login | Log in | Public |
| GET | /api/communities | List communities (optional `?search=` on name) | Public |
| GET | /api/communities/:id | Get one community (404 if missing) | Public |
| POST | /api/communities | Create a community | User |
| POST | /api/communities/:id/join | Join a community | User |
| DELETE | /api/communities/:id/leave | Leave a community | Member |
| GET | /api/communities/:id/posts | List posts in a community | Member |
| POST | /api/communities/:id/posts | Create a post | Member |
| DELETE | /api/posts/:id | Delete a post | Moderator / Owner |
| POST | /api/posts/:id/comments | Comment on a post | Member |