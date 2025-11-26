# Panduan Lengkap Claim & Approval untuk Aplikasi Android

## 1. Alur Lengkap Claim hingga Approval

### 1.1 Alur User Membuat Claim

1. **User Login** → Dapat JWT token
2. **User Pilih Item** → Dari list items yang tersedia
3. **User Upload Bukti** → Upload gambar bukti (KTP, foto item, dll.)
4. **User Submit Claim** → Kirim data claim dengan item ID dan bukti
5. **Claim Status: Pending** → Menunggu approval admin

### 1.2 Alur Admin Approval/Reject

1. **Admin Login** → Dapat JWT token admin
2. **Admin Lihat List Claims Pending** → Filter claims dengan status "pending"
3. **Admin Review Claim** → Lihat detail claim, item, dan bukti
4. **Admin Approve/Reject** → Update status claim
5. **Sistem Auto-Update Item** → Jika approve, status item otomatis menjadi "claimed"

---

## 2. Endpoint API

### 2.1 Auth

| Tujuan | Method | URL | Auth |
|--------|--------|-----|------|
| Login | POST | `/api/auth/local` | No |
| Get User Profile | GET | `/api/users/me?populate=*` | Yes |

### 2.2 Item

| Tujuan | Method | URL | Auth |
|--------|--------|-----|------|
| List Items | GET | `/api/items?populate=*` | Optional |
| Detail Item | GET | `/api/items/{documentId}?populate=*` | Optional |
| List Items by Status | GET | `/api/items?filters[statusItem][$eq]=open&populate=*` | Optional |

### 2.3 Claim

| Tujuan | Method | URL | Auth |
|--------|--------|-----|------|
| Create Claim | POST | `/api/claims` | Yes |
| List My Claims | GET | `/api/claims?filters[claimer][id][$eq]={userId}&populate=*` | Yes |
| List Claims Pending | GET | `/api/claims?filters[statusClaim][$eq]=pending&populate=*` | Yes (Admin) |
| Detail Claim | GET | `/api/claims/{documentId}?populate[item][populate]=*` | Yes |
| Approve Claim | PUT | `/api/claims/{documentId}` | Yes (Admin) |
| Reject Claim | PUT | `/api/claims/{documentId}` | Yes (Admin) |

### 2.4 Upload

| Tujuan | Method | URL | Auth |
|--------|--------|-----|------|
| Upload File | POST | `/api/upload` | Yes |

**Base URL:** `http://localhost:1338` (development) atau URL production

---

## 3. Struktur Request & Response

### 3.1 Login User

**Request:**
```
POST /api/auth/local
Content-Type: application/json
```

**Body:**
```json
{
  "identifier": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john",
    "email": "user@example.com",
    "fullname": "John Doe",
    "phone": "081234567890"
  }
}
```

**Simpan `jwt` untuk header Authorization di request berikutnya.**

---

### 3.2 Get List Items (Untuk User Pilih Item)

**Request:**
```
GET /api/items?filters[statusItem][$eq]=open&populate=*
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "data": [
    {
      "id": 18,
      "documentId": "iqscuhqtace3jr6o1dhowo5l",
      "name": "Handphone Samsung",
      "description": "HP Samsung ditemukan di kantin",
      "location": "Kantin",
      "type": "found",
      "statusItem": "open",
      "reporterName": "Akmal",
      "reporterPhone": "089789876789",
      "imageUrl": {
        "id": 1,
        "documentId": "tqhgkd4zvdkmut2aesel9f4o",
        "url": "/uploads/image.jpg",
        "formats": {
          "thumbnail": {
            "url": "/uploads/thumbnail_image.jpg"
          }
        }
      },
      "createdAt": "2025-11-25T19:38:33.633Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 25,
      "pageCount": 1,
      "total": 1
    }
  }
}
```

---

### 3.3 Upload Bukti (KTP, Foto, dll.)

**Request:**
```
POST /api/upload
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Body (form-data):**
- Key: `files`
- Type: File
- Value: Pilih file gambar

**Response:**
```json
[
  {
    "id": 39,
    "documentId": "yv0jlyxgmc9u42hc7boq1edv",
    "name": "IMG_20251126_043035786.jpg",
    "url": "/uploads/IMG_20251126_043035786_ac5959b772.jpg",
    "formats": {
      "thumbnail": {
        "url": "/uploads/thumbnail_IMG_20251126_043035786_ac5959b772.jpg"
      }
    },
    "size": 14.44,
    "mime": "image/jpeg"
  }
]
```

**Simpan `id` atau `documentId` file untuk digunakan di claim.**

---

### 3.4 Create Claim

**Request:**
```
POST /api/claims
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "data": {
    "claimerName": "Dodong",
    "claimerPhone": "089878987654",
    "claimerUsername": "dodong123",
    "description": "Saya mengklaim handphone ini karena sesuai dengan ciri-ciri HP saya yang hilang",
    "statusClaim": "pending",
    "item": "iqscuhqtace3jr6o1dhowo5l",
    "imageUrl": 39,
    "claimerktm": 40
  }
}
```

**Field:**
- `claimerName` (string, required): Nama pengklaim
- `claimerPhone` (string, required): Nomor telepon pengklaim
- `claimerUsername` (string, optional): Username pengklaim
- `description` (text, required): Deskripsi/alasan klaim
- `statusClaim` (enum, default: "pending"): Status klaim
- `item` (relation, required): DocumentId atau ID item yang diklaim
- `imageUrl` (media ID, optional): ID file bukti foto
- `claimerktm` (media ID, optional): ID file foto KTM

**Response:**
```json
{
  "data": {
    "id": 44,
    "documentId": "szo9d0524i6rhgsn4p5bb63y",
    "claimerName": "Dodong",
    "claimerPhone": "089878987654",
    "description": "Saya mengklaim handphone ini...",
    "statusClaim": "pending",
    "createdAt": "2025-11-25T21:30:53.102Z",
    "updatedAt": "2025-11-25T21:30:53.102Z",
    "publishedAt": "2025-11-25T21:30:53.105Z"
  }
}
```

---

### 3.5 Get List Claims Pending (Admin)

**Request:**
```
GET /api/claims?filters[statusClaim][$eq]=pending&populate[item][populate][imageUrl]=*
Authorization: Bearer <JWT_ADMIN_TOKEN>
```

**Response:**
```json
{
  "data": [
    {
      "id": 44,
      "documentId": "szo9d0524i6rhgsn4p5bb63y",
      "claimerName": "Dodong",
      "claimerPhone": "089878987654",
      "description": "Saya mengklaim handphone ini...",
      "statusClaim": "pending",
      "imageUrl": {
        "id": 39,
        "url": "/uploads/IMG_20251126_043035786_ac5959b772.jpg"
      },
      "claimerktm": {
        "id": 40,
        "url": "/uploads/IMG_20251126_043042213_f9e0b1c7e0.jpg"
      },
      "item": {
        "id": 18,
        "documentId": "iqscuhqtace3jr6o1dhowo5l",
        "name": "Handphone Samsung",
        "description": "HP Samsung ditemukan di kantin",
        "location": "Kantin",
        "type": "found",
        "statusItem": "open",
        "imageUrl": {
          "id": 1,
          "url": "/uploads/image.jpg"
        }
      },
      "createdAt": "2025-11-25T21:30:53.102Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 25,
      "pageCount": 1,
      "total": 1
    }
  }
}
```

---

### 3.6 Get Detail Claim (Dengan Item Lengkap)

**Request:**
```
GET /api/claims/{documentId}?populate[item][populate][imageUrl]=*
Authorization: Bearer <JWT_TOKEN>
```

**Response:** Sama seperti response list claims, tapi hanya 1 item.

---

### 3.7 Approve Claim (Admin)

**Request:**
```
PUT /api/claims/{documentId}
Authorization: Bearer <JWT_ADMIN_TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "data": {
    "statusClaim": "approved",
    "adminNotes": "Klaim disetujui, silakan ambil barang di kantor dengan membawa KTM"
  }
}
```

**Response:**
```json
{
  "data": {
    "id": 44,
    "documentId": "szo9d0524i6rhgsn4p5bb63y",
    "statusClaim": "approved",
    "adminNotes": "Klaim disetujui, silakan ambil barang di kantor dengan membawa KTM",
    "updatedAt": "2025-11-25T22:00:00.000Z"
  }
}
```

**⚠️ Auto-Update:** Setelah approve, status item akan **otomatis** berubah menjadi `"claimed"` dan langsung di-publish. Tidak perlu request terpisah.

---

### 3.8 Reject Claim (Admin)

**Request:**
```
PUT /api/claims/{documentId}
Authorization: Bearer <JWT_ADMIN_TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "data": {
    "statusClaim": "rejected",
    "adminNotes": "Bukti tidak valid atau tidak sesuai dengan item yang diklaim"
  }
}
```

**Response:**
```json
{
  "data": {
    "id": 44,
    "documentId": "szo9d0524i6rhgsn4p5bb63y",
    "statusClaim": "rejected",
    "adminNotes": "Bukti tidak valid atau tidak sesuai dengan item yang diklaim",
    "updatedAt": "2025-11-25T22:00:00.000Z"
  }
}
```

**Catatan:** Reject tidak mengubah status item, item tetap dalam status sebelumnya.

---

### 3.9 Get My Claims (User)

**Request:**
```
GET /api/claims?filters[claimer][id][$eq]={userId}&populate[item][populate][imageUrl]=*
Authorization: Bearer <JWT_TOKEN>
```

**Response:** Sama seperti list claims, tapi hanya claims milik user tersebut.

**Catatan:** `{userId}` bisa didapat dari `/api/users/me` response.

---

## 4. Flow Diagram untuk Aplikasi Android

### 4.1 Flow User: Create Claim

```
1. User Login
   ↓
2. Get List Items (status = "open")
   ↓
3. User Pilih Item
   ↓
4. User Pilih Foto Bukti (KTP, Foto Item, dll.)
   ↓
5. Upload File(s) ke /api/upload
   ↓
6. Dapat File ID(s)
   ↓
7. Create Claim dengan:
   - Item DocumentId
   - File ID(s) untuk bukti
   - Data claimer
   ↓
8. Claim Created (status = "pending")
   ↓
9. Tampilkan "Claim berhasil dibuat, menunggu approval admin"
```

### 4.2 Flow Admin: Approve/Reject

```
1. Admin Login
   ↓
2. Get List Claims Pending
   ↓
3. Admin Pilih Claim untuk Review
   ↓
4. Get Detail Claim (dengan item dan bukti)
   ↓
5. Admin Review:
   - Lihat detail item
   - Lihat bukti foto
   - Baca deskripsi claim
   ↓
6a. Jika Approve:
    PUT /api/claims/{documentId}
    Body: { "statusClaim": "approved", "adminNotes": "..." }
    ↓
    Status Item Auto-Update ke "claimed"
    ↓
    Tampilkan "Claim approved, item status updated"
    
6b. Jika Reject:
    PUT /api/claims/{documentId}
    Body: { "statusClaim": "rejected", "adminNotes": "..." }
    ↓
    Tampilkan "Claim rejected"
```

### 4.3 Flow User: Cek Status Claim

```
1. User Login
   ↓
2. Get My Claims
   ↓
3. Tampilkan List Claims dengan Status:
   - Pending (menunggu approval)
   - Approved (disetujui)
   - Rejected (ditolak)
   ↓
4. User Bisa Lihat Detail:
   - Status claim
   - Admin notes (jika ada)
   - Detail item yang diklaim
```

---

## 5. Status Enum Values

### 5.1 Status Claim

| Value | Description | Warna UI (Saran) |
|-------|-------------|------------------|
| `pending` | Menunggu approval | Orange/Yellow |
| `approved` | Disetujui | Green |
| `rejected` | Ditolak | Red |

### 5.2 Status Item

| Value | Description | Warna UI (Saran) |
|-------|-------------|------------------|
| `open` | Masih tersedia | Blue |
| `claimed` | Sudah diklaim | Orange |
| `resolved` | Selesai | Gray |

---

## 6. Error Handling

### 6.1 Common Errors

**401 Unauthorized:**
```json
{
  "error": {
    "status": 401,
    "message": "Unauthorized"
  }
}
```
**Solusi:** Pastikan JWT token valid dan belum expired. Lakukan login ulang.

**403 Forbidden:**
```json
{
  "error": {
    "status": 403,
    "message": "Forbidden"
  }
}
```
**Solusi:** User tidak memiliki permission. Pastikan user adalah admin untuk approve/reject.

**400 Bad Request:**
```json
{
  "error": {
    "status": 400,
    "message": "Validation error",
    "details": {
      "errors": [
        {
          "path": ["item"],
          "message": "item is required"
        }
      ]
    }
  }
}
```
**Solusi:** Periksa field yang required sudah diisi dengan benar.

**404 Not Found:**
```json
{
  "error": {
    "status": 404,
    "message": "Not found"
  }
}
```
**Solusi:** DocumentId tidak valid atau data tidak ditemukan.

---

## 7. Best Practices untuk Aplikasi Android

### 7.1 Token Management

- Simpan JWT token di **SharedPreferences** atau **DataStore**
- Cek token expiration sebelum request
- Auto-refresh token jika expired (login ulang)
- Clear token saat logout

### 7.2 Error Handling

- Tampilkan pesan error yang user-friendly
- Handle network errors (no internet, timeout)
- Retry mechanism untuk failed requests
- Loading indicator saat request

### 7.3 Image Handling

- Compress image sebelum upload (untuk mengurangi size)
- Show progress bar saat upload
- Cache image yang sudah di-download
- Use thumbnail untuk list view

### 7.4 UI/UX

- Tampilkan status dengan badge/color coding
- Pull-to-refresh untuk list
- Pagination untuk list yang panjang
- Empty state jika tidak ada data
- Confirmation dialog sebelum approve/reject

---

## 8. Contoh Implementasi Retrofit (Kotlin)

### 8.1 Data Classes

```kotlin
data class ClaimRequest(
    val data: ClaimData
)

data class ClaimData(
    val claimerName: String,
    val claimerPhone: String,
    val claimerUsername: String? = null,
    val description: String,
    val statusClaim: String = "pending",
    val item: String, // documentId
    val imageUrl: Int? = null,
    val claimerktm: Int? = null
)

data class ClaimResponse(
    val data: Claim
)

data class Claim(
    val id: Int,
    val documentId: String,
    val claimerName: String,
    val claimerPhone: String,
    val description: String,
    val statusClaim: String,
    val adminNotes: String?,
    val item: Item?,
    val imageUrl: MediaFile?,
    val claimerktm: MediaFile?,
    val createdAt: String,
    val updatedAt: String
)

data class Item(
    val id: Int,
    val documentId: String,
    val name: String,
    val description: String,
    val location: String,
    val type: String,
    val statusItem: String,
    val imageUrl: MediaFile?
)

data class MediaFile(
    val id: Int,
    val documentId: String,
    val url: String,
    val formats: ImageFormats?
)

data class ImageFormats(
    val thumbnail: ImageFormat?,
    val small: ImageFormat?,
    val medium: ImageFormat?,
    val large: ImageFormat?
)

data class ImageFormat(
    val url: String,
    val width: Int,
    val height: Int
)
```

### 8.2 API Interface

```kotlin
interface StrapiApi {
    @POST("/api/auth/local")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>
    
    @GET("/api/users/me")
    suspend fun getProfile(@Header("Authorization") token: String): Response<User>
    
    @GET("/api/items")
    suspend fun getItems(
        @Header("Authorization") token: String?,
        @Query("filters[statusItem][\$eq]") status: String? = "open",
        @Query("populate") populate: String = "*"
    ): Response<ItemsResponse>
    
    @Multipart
    @POST("/api/upload")
    suspend fun uploadFile(
        @Header("Authorization") token: String,
        @Part file: MultipartBody.Part
    ): Response<List<MediaFile>>
    
    @POST("/api/claims")
    suspend fun createClaim(
        @Header("Authorization") token: String,
        @Body request: ClaimRequest
    ): Response<ClaimResponse>
    
    @GET("/api/claims")
    suspend fun getClaims(
        @Header("Authorization") token: String,
        @Query("filters[statusClaim][\$eq]") status: String? = null,
        @Query("populate[item][populate][imageUrl]") populate: String = "*"
    ): Response<ClaimsResponse>
    
    @GET("/api/claims/{documentId}")
    suspend fun getClaimDetail(
        @Header("Authorization") token: String,
        @Path("documentId") documentId: String,
        @Query("populate[item][populate][imageUrl]") populate: String = "*"
    ): Response<ClaimResponse>
    
    @PUT("/api/claims/{documentId}")
    suspend fun updateClaim(
        @Header("Authorization") token: String,
        @Path("documentId") documentId: String,
        @Body request: UpdateClaimRequest
    ): Response<ClaimResponse>
}
```

### 8.3 Update Claim Request

```kotlin
data class UpdateClaimRequest(
    val data: UpdateClaimData
)

data class UpdateClaimData(
    val statusClaim: String,
    val adminNotes: String? = null
)
```

---

## 9. Testing Checklist

### 9.1 User Flow

- [ ] Login berhasil, dapat JWT token
- [ ] Get list items berhasil, tampil items dengan status "open"
- [ ] Upload file bukti berhasil, dapat file ID
- [ ] Create claim berhasil dengan item dan bukti
- [ ] Get my claims menampilkan claim yang dibuat
- [ ] Status claim tampil dengan benar (pending/approved/rejected)

### 9.2 Admin Flow

- [ ] Admin login berhasil
- [ ] Get list claims pending berhasil
- [ ] Get detail claim menampilkan item dan bukti lengkap
- [ ] Approve claim berhasil, status berubah ke "approved"
- [ ] Setelah approve, status item otomatis menjadi "claimed"
- [ ] Reject claim berhasil, status berubah ke "rejected"
- [ ] Admin notes tersimpan dengan benar

### 9.3 Error Cases

- [ ] Handle 401 Unauthorized (token expired)
- [ ] Handle 403 Forbidden (user bukan admin)
- [ ] Handle 400 Bad Request (validation error)
- [ ] Handle 404 Not Found (documentId tidak valid)
- [ ] Handle network error (no internet)

---

## 10. Catatan Penting

1. **DocumentId vs ID:**
   - Gunakan `documentId` (string) untuk URL endpoint
   - Bisa pakai `id` (integer) untuk relasi di body POST

2. **Populate Nested Relations:**
   - Untuk get claim dengan item dan imageUrl item: `populate[item][populate][imageUrl]=*`
   - Untuk get item dengan claims: `populate[claims][populate]=*`

3. **Auto-Update Status Item:**
   - Hanya terjadi saat claim di-approve
   - Item langsung di-publish (tidak perlu save manual)
   - Tidak terjadi saat claim di-reject

4. **File Upload:**
   - Upload file terlebih dahulu sebelum create claim
   - Simpan file ID untuk digunakan di claim
   - Support multiple files (imageUrl, claimerktm)

5. **Filter Claims:**
   - Filter by status: `filters[statusClaim][$eq]=pending`
   - Filter by user: `filters[claimer][id][$eq]={userId}`
   - Combine filters dengan `&`

---

## 11. URL Base

**Development:**
```
http://localhost:1338
```

**Production:**
```
https://your-strapi-domain.com
```

**Catatan:** Ganti base URL sesuai environment (development/production).

---

Dokumentasi ini mencakup semua alur dari create claim hingga approve/reject untuk aplikasi Android. Gunakan sebagai referensi saat implementasi.

