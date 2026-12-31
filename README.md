# Full-Stack Assignment

Repo นี้มี 2 project แยกกัน แต่ละ folder ติดตั้งและรันได้เอง

| Folder | คืออะไร |
|---|---|
| [`encryption-service`](./encryption-service) | NestJS API สำหรับเข้ารหัสและถอดรหัสข้อมูลด้วย AES + RSA มี Swagger |
| [`merge-sorted`](./merge-sorted) | ฟังก์ชัน TypeScript รวม array ที่เรียงแล้ว 3 ชุดเป็นชุดเดียวจากน้อยไปมาก โดยไม่ใช้ sort function |

## สิ่งที่ต้องมี

- Node.js 20 ขึ้นไป
- Git

```sh
git clone https://github.com/hygenec2olkid/full-stack_assignment.git
cd full-stack_assignment
```

## รัน unit test

เริ่มจาก root ของ repo ไม่ต้องสร้าง key หรือตั้งค่าอะไรเพิ่ม

```sh
(cd encryption-service && npm install && npm test)
(cd merge-sorted && npm install && npm test)
```

## ลองใช้ encryption-service

1. สร้าง RSA key (ทำครั้งเดียว)

   ```sh
   cd encryption-service
   openssl genrsa -out keys/private.pem 2048
   openssl rsa -in keys/private.pem -pubout -out keys/public.pem
   ```

   หรือสร้างจาก https://cryptotools.net/rsagen แล้วบันทึกเป็นสองไฟล์ข้างต้น

2. เริ่ม service

   ```sh
   npm start
   ```

3. เปิด http://localhost:3000/api-docs แล้วกด **Try it out**

   - `POST /get-encrypt-data`: ส่ง `{"payload": "hello"}` จะได้ `data1` และ `data2`
   - `POST /get-decrypt-data`: ส่ง `data1` และ `data2` ที่ได้ จะได้ `hello` กลับมา

รายละเอียด API และ error code อยู่ใน [README ของ encryption-service](./encryption-service/README.md)

## ลองใช้ merge-sorted

เริ่มจาก root ของ repo

```sh
cd merge-sorted
npm start
```

ผลลัพธ์คือตัวเลข 0 ถึง 9 เรียงจากน้อยไปมาก (มี 0 สองตัว) แก้ข้อมูลตัวอย่างได้ที่ `merge-sorted/src/main.ts`
