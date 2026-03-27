import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../user';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrls: ['./user-form.css'],
})
export class UserFormComponent implements OnInit {
  userForm!: FormGroup;
  isEditMode = false;
  userId!: number;
  errorMessages: any = {};

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.userForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      note: [''],
    });

    this.userId = Number(this.route.snapshot.paramMap.get('id'));

    if (this.userId) {
      this.isEditMode = true;
      this.userService.getUserById(this.userId).subscribe((user) => {
        this.userForm.patchValue(user);
      });
    }
  }

  onSubmit() {
    if (this.userForm.invalid) return;

    // Clear previous errors
    this.errorMessages = {};

    const request = this.isEditMode
      ? this.userService.updateUser(this.userId, this.userForm.value)
      : this.userService.createUser(this.userForm.value);

    request.subscribe({
      next: () => {
        this.router.navigate(['/']);
      },

      error: (err) => {
        if (err.status === 400) {
          if (err.error.errors) {
            this.errorMessages = err.error.errors;
          } else if (err.error.message) {
            this.errorMessages = { email: err.error.message };
          }
          this.userForm.get('email')?.markAsTouched();
          this.cdr.detectChanges();
        } else {
          console.error('Unexpected error:', err);
        }
      },
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
