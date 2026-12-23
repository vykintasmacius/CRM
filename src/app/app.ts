import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { firstValueFrom } from 'rxjs';
import { auth, firebaseConfig } from './firebase';

interface Contact {
  firstName: string;
  lastName: string;
  position: string;
  phone: string;
}

interface Company {
  name: string;
  code: string;
  vat: string;
  address: string;
  email: string;
  phone: string;
  contacts: Contact[];
}

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  http = inject(HttpClient);

  loginEmail = '';
  loginPassword = '';
  user = signal<User | null>(null);
  authStatus = signal<'checking' | 'empty' | 'working' | 'error'>('checking');
  authError = signal('');

  name = '';
  code = '';
  vat = '';
  address = '';
  email = '';
  phone = '';
  contacts: Contact[] = [{ firstName: '', lastName: '', position: '', phone: '' }];

  companies = signal<Company[]>([]);
  loadStatus = signal<'loading' | 'ok' | 'error'>('loading');
  loadError = signal('');
  saveStatus = signal<'empty' | 'saving' | 'ok' | 'invalid' | 'error'>('empty');
  saveError = signal('');

  constructor() {
    onAuthStateChanged(auth, (user) => {
      this.user.set(user);
      this.authStatus.set('empty');
      this.companies.set([]);
      if (user !== null) {
        this.loadCompanies();
      }
    });
  }

  async login(form: NgForm) {
    if (!form.valid) {
      form.control.markAllAsTouched();
      return;
    }

    this.authStatus.set('working');
    try {
      await signInWithEmailAndPassword(auth, this.loginEmail, this.loginPassword);
      this.loginPassword = '';
    }
    catch (error: any) {
      this.authError.set(this.getError(error));
      this.authStatus.set('error');
    }
  }

  async register(form: NgForm) {
    if (!form.valid) {
      form.control.markAllAsTouched();
      return;
    }

    this.authStatus.set('working');
    try {
      await createUserWithEmailAndPassword(auth, this.loginEmail, this.loginPassword);
      this.loginPassword = '';
    }
    catch (error: any) {
      this.authError.set(this.getError(error));
      this.authStatus.set('error');
    }
  }

  async logout() {
    await signOut(auth);
    this.clearForm();
    this.saveStatus.set('empty');
  }

  async getUrl() {
    const token = await auth.currentUser?.getIdToken();
    return firebaseConfig.databaseURL + '/companies.json?auth=' + token;
  }

  async loadCompanies() {
    this.loadStatus.set('loading');
    try {
      const url = await this.getUrl();
      const data = await firstValueFrom(this.http.get<Record<string, Company> | null>(url));
      if (data !== null) {
        this.companies.set(Object.values(data));
      }
      else {
        this.companies.set([]);
      }
      this.loadStatus.set('ok');
    }
    catch (error: any) {
      this.loadError.set(this.getError(error));
      this.loadStatus.set('error');
    }
  }

  async saveCompany(form: NgForm) {
    if (!form.valid) {
      form.control.markAllAsTouched();
      this.saveStatus.set('invalid');
      return;
    }

    const company = this.getCompany();
    console.log(company);

    this.saveStatus.set('saving');
    try {
      const url = await this.getUrl();
      await firstValueFrom(this.http.post(url, company));
      this.clearForm();
      form.control.markAsUntouched();
      this.saveStatus.set('ok');
      this.loadCompanies();
    }
    catch (error: any) {
      this.saveError.set(this.getError(error));
      this.saveStatus.set('error');
    }
  }

  getError(error: any) {
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      return 'Wrong email or password!';
    }
    else if (error.code === 'auth/email-already-in-use') {
      return 'This email is already registered!';
    }
    else if (error.code === 'auth/too-many-requests') {
      return 'Too many tries, please wait a bit!';
    }
    else if (error.code === 'auth/network-request-failed') {
      return 'Could not connect to Firebase!';
    }
    else if (error.status === 0) {
      return 'Could not connect to the database!';
    }
    else if (error.status === 401 || error.status === 403) {
      return 'You do not have permission!';
    }
    else {
      return 'Something went wrong!';
    }
  }

  addContact() {
    this.contacts.push({ firstName: '', lastName: '', position: '', phone: '' });
  }

  deleteContact(i: number) {
    this.contacts.splice(i, 1);
  }

  getCompany() {
    const company: Company = {
      name: this.name,
      code: this.code,
      vat: this.vat,
      address: this.address,
      email: this.email,
      phone: this.phone,
      contacts: [],
    };
    for (const contact of this.contacts) {
      if (contact.firstName !== '' || contact.lastName !== '' || contact.position !== '' || contact.phone !== '') {
        company.contacts.push(contact);
      }
    }
    return company;
  }

  clearForm() {
    this.name = '';
    this.code = '';
    this.vat = '';
    this.address = '';
    this.email = '';
    this.phone = '';
    this.contacts = [{ firstName: '', lastName: '', position: '', phone: '' }];
  }
}
