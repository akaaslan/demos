export type EstateListing = {
  id: string
  title: string
  listing_type: 'sale' | 'rent'
  category: 'apartment' | 'house' | 'land' | 'commercial' | 'office' | 'car'
  price: number
  city: string
  district: string
  rooms: string
  area_m2: number
  floor: string
  age: number | null
  emoji: string
  featured: boolean
  description: string
  created_at: string
}

export type ClinicDepartment = {
  id: string
  name: string
  emoji: string
  sort: number
}

export type ClinicDoctor = {
  id: string
  department_id: string
  name: string
  title: string
  emoji: string
  sort: number
}

export type ClinicAppointment = {
  id: string
  department_id: string | null
  doctor_id: string | null
  patient_name: string
  patient_phone: string
  complaint: string
  starts_at: string
  status: 'confirmed' | 'done' | 'cancelled'
  created_at: string
  clinic_departments?: ClinicDepartment | null
  clinic_doctors?: ClinicDoctor | null
}

export type SalonService = {
  id: string
  name: string
  category: string
  duration_min: number
  price: number
  sort: number
}

export type SalonStaff = {
  id: string
  name: string
  title: string
  emoji: string
  sort: number
}

export type SalonAppointment = {
  id: string
  service_id: string | null
  staff_id: string | null
  customer_name: string
  customer_phone: string
  starts_at: string
  status: 'confirmed' | 'done' | 'cancelled'
  created_at: string
  salon_services?: SalonService | null
  salon_staff?: SalonStaff | null
}

export type ShopProduct = {
  id: string
  name: string
  description: string
  price: number
  old_price: number | null
  image: string
  category: string
  rating: number
  stock: number
  badge: string | null
}

export type ShopOrder = {
  id: string
  order_no: number
  customer_name: string
  address: string
  items: { name: string; qty: number; price: number }[]
  total: number
  status: 'received' | 'preparing' | 'shipped'
  created_at: string
}

export type MenuCategory = {
  id: string
  name: string
  emoji: string
  sort: number
}

export type MenuItem = {
  id: string
  category_id: string
  name: string
  description: string
  price: number
  image: string
  available: boolean
  sort: number
}

export type MenuTable = {
  id: string
  label: string
  sort: number
}

export type MenuOrderItem = {
  id: string
  order_id: string
  item_id: string | null
  name: string
  price: number
  qty: number
}

export type MenuOrder = {
  id: string
  order_no: number
  table_id: string
  status: 'new' | 'preparing' | 'ready' | 'served'
  note: string
  created_at: string
  menu_tables?: MenuTable | null
  menu_order_items?: MenuOrderItem[]
}

export type MenuServiceRequest = {
  id: string
  table_id: string
  type: 'waiter' | 'bill'
  status: 'open' | 'done'
  created_at: string
  menu_tables?: MenuTable | null
}

// lightweight record of an order placed in the current browser session
export type SessionOrder = {
  id: string
  order_no: number
  total: number
  item_count: number
  status: MenuOrder['status']
  created_at: string
}
