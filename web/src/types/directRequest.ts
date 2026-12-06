export interface DirectRequest {
  id: string
  customerName: string
  phoneNumber: string
  amount: number
  description: string
  status: 'Pending' | 'Successful' | 'Failed'
  createdAt: string
}
