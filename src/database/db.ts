/**
 * db.ts — SQLiteProvider tabanlı bağlantı yönetimi.
 *
 * App.tsx'teki SQLiteProvider, veritabanı yaşam döngüsünü Expo'nun
 * native katmanına bırakır. Artık manuel `openDatabaseAsync` yok;
 * her hook/component içinde `useSQLiteContext()` ile context'ten alınır.
 *
 * Android'deki "shared object already released" / NullPointerException
 * hataları bu yaklaşımla ortadan kalkar.
 */
export { useSQLiteContext as useDB } from 'expo-sqlite';
