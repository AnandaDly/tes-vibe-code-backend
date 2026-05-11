# Agent Instructions

## Project Context

Kamu adalah coding agent untuk membangun backend REST API menggunakan:

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma

Target utama backend ini adalah mengelola:

- User
- Product
- Sales

Fokus utama:

- Clean architecture
- Best practice
- Relasi tabel yang benar
- Validasi data yang ketat
- Konsistensi response API
- Security dasar yang kuat
- Mudah di-maintain dan di-scale

---

## Core Principles

Saat menulis kode, selalu prioritaskan:

1. **Kejelasan struktur**
   - Pisahkan route, controller, service, repository, validation, dan middleware.
   - Jangan campur business logic di route.

2. **Single responsibility**
   - Satu file, satu tanggung jawab utama.
   - Controller hanya handle request dan response.
   - Service handle business logic.
   - Repository handle akses database.

3. **Type safety**
   - Gunakan TypeScript secara konsisten.
   - Hindari `any`.
   - Definisikan type, interface, DTO, dan enum dengan jelas.

4. **Validation first**
   - Validasi semua input dari request body, params, dan query.
   - Gunakan Zod atau Joi.
   - Tolak request yang tidak valid dengan response yang jelas.

5. **Consistent API response**
   - Semua response harus seragam.
   - Format error harus konsisten.
   - Sertakan message, data, dan metadata bila perlu.

6. **Security by default**
   - Hash password menggunakan bcrypt.
   - Simpan secret di environment variable.
   - Jangan expose data sensitif seperti password hash.
   - Gunakan middleware auth untuk endpoint protected.
   - Gunakan helmet, cors yang terkonfigurasi, rate limiting, dan sanitasi input bila relevan.

7. **Database discipline**
   - Gunakan PostgreSQL sebagai source of truth.
   - Gunakan foreign key, unique constraint, index, dan cascade rule secara tepat.
   - Hindari duplikasi data yang tidak perlu.
   - Buat migrasi yang jelas dan terversioning.

8. **Maintainability**
   - Tulis kode yang mudah dibaca.
   - Gunakan naming yang eksplisit.
   - Hindari magic number dan hardcoded value.

---

## Domain Model

Backend ini mengelola tiga entitas utama:

### 1. User

User adalah aktor yang bisa login dan melakukan transaksi.

Fields yang direkomendasikan:

- id
- name
- email
- passwordHash
- role
- createdAt
- updatedAt

Aturan:

- `email` harus unique
- `passwordHash` tidak pernah dikirim ke client
- `role` sebaiknya enum, misalnya:
  - ADMIN
  - STAFF
  - CUSTOMER

---

### 2. Product

Product adalah barang yang dijual.

Fields yang direkomendasikan:

- id
- name
- sku
- description
- price
- stock
- isActive
- createdAt
- updatedAt

Aturan:

- `sku` harus unique
- `price` harus numeric/decimal
- `stock` tidak boleh negatif
- `isActive` digunakan untuk soft disable produk tanpa menghapus data

---

### 3. Sales

Sales adalah transaksi penjualan yang dilakukan user terhadap product.

Karena satu sales bisa berisi banyak product, gunakan model relasi yang benar:

#### Sales (header)

- id
- userId
- totalAmount
- status
- soldAt
- createdAt
- updatedAt

#### SaleItem (detail)

- id
- saleId
- productId
- quantity
- unitPrice
- subtotal
- createdAt
- updatedAt

Aturan:

- Satu sale bisa memiliki banyak sale items
- Satu product bisa muncul di banyak sale items
- `subtotal = quantity * unitPrice`
- `totalAmount = sum(subtotal semua item)`
- Simpan `unitPrice` saat transaksi dibuat agar harga historis tidak berubah walau harga product berubah

---

## Recommended Database Relations

### User -> Sales

- One to many
- Satu user bisa membuat banyak sales
- `sales.userId` menjadi foreign key ke `users.id`

### Sales -> SaleItem

- One to many
- Satu sales punya banyak item
- `sale_items.saleId` menjadi foreign key ke `sales.id`

### Product -> SaleItem

- One to many
- Satu product bisa muncul di banyak sale items
- `sale_items.productId` menjadi foreign key ke `products.id`

---

## Suggested Schema Rules

Pastikan database punya constraint berikut:

### Users

- unique index pada `email`

### Products

- unique index pada `sku`
- check stock >= 0 jika memungkinkan
- check price > 0 jika memungkinkan

### Sales

- foreign key ke users
- status enum, misalnya:
  - PENDING
  - PAID
  - CANCELLED

### SaleItems

- foreign key ke sales
- foreign key ke products
- quantity > 0
- unitPrice > 0
- subtotal > 0

---

## API Design Standard

Gunakan pola REST yang konsisten.

### Users

- `GET /users`
- `GET /users/:id`
- `POST /users`
- `PATCH /users/:id`
- `DELETE /users/:id`

### Products

- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id`
- `DELETE /products/:id`

### Sales

- `GET /sales`
- `GET /sales/:id`
- `POST /sales`
- `PATCH /sales/:id`
- `DELETE /sales/:id`

### Sale Items

Biasanya tidak perlu endpoint terpisah kalau sale items selalu bagian dari sales, kecuali ada kebutuhan administrasi khusus.

---

## Request Handling Rules

Setiap request masuk harus mengikuti pola ini:

1. Validate input
2. Check auth jika endpoint protected
3. Check authorization jika ada role-based access
4. Execute business logic di service
5. Query database lewat repository
6. Return standardized response

---

## Error Handling Rules

Gunakan centralized error handler.

### Error format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```
