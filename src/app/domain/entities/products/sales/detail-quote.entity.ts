/**
 * Representa el detalle de un producto dentro de una cotización.
 */
export class DetailQuoteEntity {
  id: string;
  quoteId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;

  /**
   * @param {string} id - El ID del detalle de la cotización.
   * @param {string} quoteId - El ID de la cotización a la que pertenece.
   * @param {string} productId - El ID del producto.
   * @param {string} productName - El nombre del producto.
   * @param {number} quantity - La cantidad del producto.
   * @param {number} unitPrice - El precio unitario en el momento de la cotización.
   */
  constructor(
    id: string,
    quoteId: string,
    productId: string,
    productName: string,
    quantity: number,
    unitPrice: number
  ) {
    this.id = id;
    this.quoteId = quoteId;
    this.productId = productId;
    this.productName = productName;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.subtotal = quantity * unitPrice;
  }
}