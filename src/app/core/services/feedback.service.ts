import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  success(title: string, text?: string): void {
    this.toast('success', title, text);
  }

  info(title: string, text?: string): void {
    this.toast('info', title, text);
  }

  warning(title: string, text?: string): void {
    this.toast('warning', title, text);
  }

  error(title: string, text?: string): void {
    void Swal.fire({
      icon: 'error',
      title,
      text,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#0f62fe'
    });
  }

  async confirm(options: {
    title: string;
    text: string;
    confirmText?: string;
    cancelText?: string;
    icon?: SweetAlertIcon;
  }): Promise<boolean> {
    const result = await Swal.fire({
      icon: options.icon ?? 'warning',
      title: options.title,
      text: options.text,
      showCancelButton: true,
      confirmButtonText: options.confirmText ?? 'Confirmar',
      cancelButtonText: options.cancelText ?? 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#667085',
      reverseButtons: true
    });

    return result.isConfirmed;
  }

  private toast(icon: SweetAlertIcon, title: string, text?: string): void {
    void Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      text,
      showConfirmButton: false,
      timer: 3200,
      timerProgressBar: true
    });
  }
}
