export class QuoteEntity {
  id: string;
  customerId: string;
  customerName: string;
  date: Date;
  total: number;
  status: string;
  employeeId: string;
  employeeName: string;

  constructor(
    id: string,
    customerId: string,
    customerName: string,
    date: Date,
    total: number,
    status: string,
    employeeId: string,
    employeeName: string
  ) {
    this.id = id;
    this.customerId = customerId;
    this.customerName = customerName;
    this.date = date;
    this.total = total;
    this.status = status;
    this.employeeId = employeeId;
    this.employeeName = employeeName;
  }
}
