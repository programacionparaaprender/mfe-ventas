import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { getApps, initializeApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { environment } from '../../../../environments/environment';
import { DetailQuoteEntity } from '../../../domain/entities/products/sales/detail-quote.entity';
import { QuoteEntity } from '../../../domain/entities/products/sales/quote.entity';

interface CustomerRecord {
  id: string;
  name: string;
}

interface EmployeeRecord {
  id: string;
  name: string;
  lastname: string;
}

interface ProductRecord {
  id: string;
  name: string;
  price?: number;
}

interface QuoteFormData {
  customerId: string;
  employeeId: string;
  status: string;
  details: DetailQuoteEntity[];
}

const firebaseApp =
  getApps().find((app) => app.name === '[DEFAULT]') ??
  initializeApp(environment.firebaseConfig);
const db = getFirestore(firebaseApp);

@Component({
  selector: 'app-list-quotes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './list-quotes.component.html',
  styleUrl: './list-quotes.component.scss'
})
export class ListQuotesComponent implements OnInit {
  quotes: QuoteEntity[] = [];
  customers: CustomerRecord[] = [];
  employees: EmployeeRecord[] = [];
  products: ProductRecord[] = [];
  loading = true;
  error = '';
  showModal = false;
  formData: QuoteFormData = this.emptyForm();
  editingId: string | null = null;
  isSubmitting = false;
  deletingId: string | null = null;
  isViewOnly = false;
  search = '';
  currentPage = 1;
  itemsPerPage = 10;

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  get total(): number {
    return this.formData.details.reduce((sum, item) => sum + item.subtotal, 0);
  }

  get filteredQuotes(): QuoteEntity[] {
    const term = this.search.trim().toLowerCase();
    if (!term) {
      return this.quotes;
    }

    return this.quotes.filter((quote) =>
      quote.customerName.toLowerCase().includes(term) ||
      (quote.employeeName ?? '').toLowerCase().includes(term)
    );
  }

  get paginatedQuotes(): QuoteEntity[] {
    const first = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredQuotes.slice(first, first + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredQuotes.length / this.itemsPerPage));
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get indexOfFirstItem(): number {
    return this.filteredQuotes.length === 0
      ? 0
      : (this.currentPage - 1) * this.itemsPerPage;
  }

  get statusClass(): Record<string, string> {
    return {
      Borrador: 'bg-secondary',
      Enviada: 'bg-primary',
      Aceptada: 'bg-success',
      Rechazada: 'bg-danger',
      Facturada: 'bg-warning text-dark',
    };
  }

  private emptyForm(): QuoteFormData {
    return {
      customerId: '',
      employeeId: '',
      status: 'Borrador',
      details: [],
    };
  }

  async loadData(): Promise<void> {
    this.loading = true;
    this.error = '';

    try {
      const [customersSnap, productsSnap, quotesSnap, employeesSnap] =
        await Promise.all([
          getDocs(collection(db, 'customers')),
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'quotes')),
          getDocs(collection(db, 'employees')),
        ]);

      this.customers = customersSnap.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<CustomerRecord, 'id'>),
      }));
      this.products = productsSnap.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<ProductRecord, 'id'>),
      }));
      this.employees = employeesSnap.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<EmployeeRecord, 'id'>),
      }));
      this.quotes = quotesSnap.docs.map((item) => {
        const data = item.data();
        const date = data['date'] instanceof Timestamp
          ? data['date'].toDate()
          : data['date'] instanceof Date
            ? data['date']
            : new Date();

        return new QuoteEntity(
          item.id,
          data['customerId'] as string,
          data['customerName'] as string,
          date,
          Number(data['total'] ?? 0),
          data['status'] as string,
          data['employeeId'] as string,
          data['employeeName'] as string
        );
      });
      this.quotes.sort((a, b) => b.date.getTime() - a.date.getTime());
    } catch (err) {
      console.error('Error al obtener datos:', err);
      this.error = 'No se pudieron cargar los datos iniciales.';
    } finally {
      this.loading = false;
    }
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  changeItemsPerPage(): void {
    this.currentPage = 1;
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  openNewModal(): void {
    this.editingId = null;
    this.isViewOnly = false;
    this.error = '';
    this.formData = this.emptyForm();
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingId = null;
    this.isViewOnly = false;
    this.error = '';
    this.formData = this.emptyForm();
  }

  addProduct(productId: string): void {
    if (!productId || this.formData.details.some((detail) => detail.productId === productId)) {
      return;
    }

    const product = this.products.find((item) => item.id === productId);
    if (!product) {
      return;
    }

    this.formData.details = [
      ...this.formData.details,
      new DetailQuoteEntity(
        '',
        this.editingId ?? '',
        product.id,
        product.name,
        1,
        product.price ?? 0
      ),
    ];
  }

  updateQuantity(productId: string, quantity: number): void {
    this.formData.details = this.formData.details.map((detail) =>
      detail.productId === productId
        ? new DetailQuoteEntity(
            detail.id,
            detail.quoteId,
            detail.productId,
            detail.productName,
            Math.max(1, Number(quantity) || 1),
            detail.unitPrice
          )
        : detail
    );
  }

  removeProduct(productId: string): void {
    this.formData.details = this.formData.details.filter(
      (detail) => detail.productId !== productId
    );
  }

  async saveQuote(): Promise<void> {
    if (!this.formData.customerId || !this.formData.employeeId ||
        this.formData.details.length === 0) {
      this.error = 'Debe seleccionar un cliente, un vendedor y añadir al menos un producto.';
      return;
    }

    const customer = this.customers.find((item) => item.id === this.formData.customerId);
    const employee = this.employees.find((item) => item.id === this.formData.employeeId);
    if (!customer || !employee) {
      this.error = 'Cliente o vendedor no válido.';
      return;
    }

    this.isSubmitting = true;
    this.error = '';

    const header = {
      customerId: customer.id,
      customerName: customer.name,
      employeeId: employee.id,
      employeeName: `${employee.name} ${employee.lastname}`.trim(),
      date: new Date(),
      total: this.total,
      status: this.formData.status,
    };

    try {
      const batch = writeBatch(db);

      if (this.editingId) {
        const quoteRef = doc(db, 'quotes', this.editingId);
        batch.update(quoteRef, header);

        const oldDetails = await getDocs(
          collection(db, 'quotes', this.editingId, 'details')
        );
        oldDetails.docs.forEach((detailDoc) => batch.delete(detailDoc.ref));

        this.formData.details.forEach((detail) => {
          const detailRef = doc(collection(db, 'quotes', this.editingId!, 'details'));
          detail.id = detailRef.id;
          detail.quoteId = this.editingId!;
          batch.set(detailRef, { ...detail });
        });

        await batch.commit();
        await this.loadData();
      } else {
        const quoteRef = doc(collection(db, 'quotes'));
        batch.set(quoteRef, header);

        this.formData.details.forEach((detail) => {
          const detailRef = doc(collection(db, 'quotes', quoteRef.id, 'details'));
          detail.id = detailRef.id;
          detail.quoteId = quoteRef.id;
          batch.set(detailRef, { ...detail });
        });

        await batch.commit();
        await this.loadData();
      }

      this.closeModal();
    } catch (err) {
      console.error('Error al guardar la cotización:', err);
      this.error = `Error al guardar: ${err instanceof Error ? err.message : 'Error desconocido'}`;
    } finally {
      this.isSubmitting = false;
    }
  }

  async deleteQuote(id: string): Promise<void> {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta cotización?')) {
      return;
    }

    this.deletingId = id;
    this.error = '';
    try {
      await deleteDoc(doc(db, 'quotes', id));
      this.quotes = this.quotes.filter((quote) => quote.id !== id);
      if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages;
      }
    } catch (err) {
      console.error('Error al eliminar la cotización:', err);
      this.error = `Error al eliminar: ${err instanceof Error ? err.message : 'Error desconocido'}`;
    } finally {
      this.deletingId = null;
    }
  }

  async editQuote(quote: QuoteEntity): Promise<void> {
    await this.openQuoteModal(quote, false);
  }

  async viewQuote(quote: QuoteEntity): Promise<void> {
    await this.openQuoteModal(quote, true);
  }

  private async openQuoteModal(
    quote: QuoteEntity,
    isViewOnly: boolean
  ): Promise<void> {
    this.editingId = quote.id;
    this.isViewOnly = isViewOnly;
    this.error = '';

    try {
      const detailsSnap = await getDocs(
        collection(db, 'quotes', quote.id, 'details')
      );
      const details = detailsSnap.docs.map((detailDoc) => {
        const data = detailDoc.data();
        return new DetailQuoteEntity(
          detailDoc.id,
          quote.id,
          data['productId'] as string,
          data['productName'] as string,
          Number(data['quantity']),
          Number(data['unitPrice'])
        );
      });

      this.formData = {
        customerId: quote.customerId,
        employeeId: quote.employeeId,
        status: quote.status,
        details,
      };
      this.showModal = true;
    } catch (err) {
      console.error('Error al obtener los detalles:', err);
      this.error = 'No se pudieron cargar los detalles de la cotización.';
    }
  }
}
