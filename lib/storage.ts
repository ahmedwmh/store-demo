/**
 * Supabase Storage Helper
 * Functions for uploading images to Supabase Storage
 */

import { createClient } from '@supabase/supabase-js'

// Create Supabase client with service role key for admin operations
// Support both SECRET_KEY_STORAGE and SUPABASE_SERVICE_ROLE_KEY
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SECRET_KEY_STORAGE || process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables. Required: NEXT_PUBLIC_SUPABASE_URL and (SECRET_KEY_STORAGE or SUPABASE_SERVICE_ROLE_KEY)')
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

const BUCKET_NAME = process.env.BUCKET_NAME || 'product-images'

/**
 * Download image from URL and upload to Supabase Storage
 */
export async function uploadImageFromUrl(
  imageUrl: string,
  folder: string,
  fileName: string
): Promise<string> {
  try {
    console.log(`📤 Downloading image from: ${imageUrl}`)
    
    // Download image from URL
    const response = await fetch(imageUrl)
    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    // Get content type from response or infer from file extension
    const contentType = response.headers.get('content-type') || 
      (fileName.endsWith('.png') ? 'image/png' : 
       fileName.endsWith('.webp') ? 'image/webp' : 
       fileName.endsWith('.gif') ? 'image/gif' : 
       'image/jpeg')

    // Create file path
    const filePath = `${folder}/${fileName}`

    console.log(`📤 Uploading to Supabase Storage: ${filePath}`)

    // Upload to Supabase Storage using Buffer (works in Node.js)
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        cacheControl: '3600',
        upsert: true,
        contentType: contentType,
      })

    if (error) {
      throw new Error(`Failed to upload image: ${error.message}`)
    }

    // Get public URL
    const { data: urlData } = supabaseAdmin.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath)

    console.log(`✅ Image uploaded successfully: ${urlData.publicUrl}`)
    return urlData.publicUrl
  } catch (error) {
    console.error(`❌ Error uploading image ${imageUrl}:`, error)
    throw error
  }
}

/**
 * Upload multiple images from URLs
 */
export async function uploadImagesFromUrls(
  images: Array<{ url: string; folder: string; fileName: string }>
): Promise<string[]> {
  const uploadPromises = images.map(({ url, folder, fileName }) =>
    uploadImageFromUrl(url, folder, fileName)
  )

  return Promise.all(uploadPromises)
}

/**
 * Ensure bucket exists and is public
 */
export async function ensureBucketExists() {
  try {
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets()

    if (listError) {
      throw new Error(`Failed to list buckets: ${listError.message}`)
    }

    const bucketExists = buckets?.some((bucket) => bucket.name === BUCKET_NAME)

    if (!bucketExists) {
      console.log(`📦 Creating bucket: ${BUCKET_NAME}`)
      const { error: createError } = await supabaseAdmin.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 52428800, // 50MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      })

      if (createError) {
        throw new Error(`Failed to create bucket: ${createError.message}`)
      }
      console.log(`✅ Bucket created: ${BUCKET_NAME}`)
    } else {
      console.log(`✅ Bucket exists: ${BUCKET_NAME}`)
    }
  } catch (error) {
    console.error('Error ensuring bucket exists:', error)
    throw error
  }
}

