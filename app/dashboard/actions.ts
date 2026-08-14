'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { Vulnerability } from '@/types/vulnerability'

export async function addVulnerability(data: Omit<Vulnerability, 'id' | 'created_at'>) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase
    .from('vulnerabilities')
    .insert([{
      ...data,
      id: crypto.randomUUID()
    }])

  if (error) {
    console.error('Error adding vulnerability:', error)
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateVulnerability(id: string, data: Partial<Omit<Vulnerability, 'id' | 'created_at'>>) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase
    .from('vulnerabilities')
    .update(data)
    .eq('id', id)

  if (error) {
    console.error('Error updating vulnerability:', error)
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteVulnerability(id: string) {
  console.log('--- DELETE REQUEST RECEIVED FOR ID:', id)
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data, error } = await supabase
    .from('vulnerabilities')
    .delete()
    .eq('id', id)
    .select()

  console.log('--- DELETED ROWS:', data)

  if (error) {
    console.error('--- Error deleting vulnerability:', error)
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
