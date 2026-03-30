# Petajico Backend

Backend quản lý xe bồn chứa Petajico, xây dựng bằng Node.js, Express và MySQL.

## Công nghệ sử dụng
- Node.js
- Express.js
- MySQL
- JWT Authentication
- Joi Validation

## Cấu trúc chính
- `src/config` cấu hình hệ thống
- `src/constants` hằng số dùng chung
- `src/middlewares` middleware
- `src/modules` các module nghiệp vụ
- `src/routes` router tổng
- `src/utils` tiện ích dùng chung

## Các module hiện có
- Auth
- User
- Vehicle
- Assignment
- Maintenance
- Part
- Log
- Dashboard

## Cài đặt

```bash
npm install