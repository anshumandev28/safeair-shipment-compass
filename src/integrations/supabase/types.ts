export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          created_by: string | null
          done: boolean
          due_at: string | null
          id: string
          kind: string
          lead_id: string | null
          organization_id: string | null
          summary: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_at?: string | null
          id?: string
          kind?: string
          lead_id?: string | null
          organization_id?: string | null
          summary: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_at?: string | null
          id?: string
          kind?: string
          lead_id?: string | null
          organization_id?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: Json | null
          created_at: string
          id: number
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: Json | null
          created_at?: string
          id?: never
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: Json | null
          created_at?: string
          id?: never
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      cargo_checks: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          dg_declared: boolean
          documents_ok: boolean
          id: string
          labels_ok: boolean
          packaging_ok: boolean
          pieces_received: number | null
          remarks: string | null
          screening_done: boolean
          screening_ref: string | null
          shipment_id: string
          weight_verified_kg: number | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          dg_declared?: boolean
          documents_ok?: boolean
          id?: string
          labels_ok?: boolean
          packaging_ok?: boolean
          pieces_received?: number | null
          remarks?: string | null
          screening_done?: boolean
          screening_ref?: string | null
          shipment_id: string
          weight_verified_kg?: number | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          dg_declared?: boolean
          documents_ok?: boolean
          id?: string
          labels_ok?: boolean
          packaging_ok?: boolean
          pieces_received?: number | null
          remarks?: string | null
          screening_done?: boolean
          screening_ref?: string | null
          shipment_id?: string
          weight_verified_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cargo_checks_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargo_checks_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: true
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          address: string | null
          company_name: string
          email: string | null
          gstin: string | null
          id: number
          invoice_prefix: string
          phone: string | null
          shipment_prefix: string
          tagline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          company_name?: string
          email?: string | null
          gstin?: string | null
          id?: number
          invoice_prefix?: string
          phone?: string | null
          shipment_prefix?: string
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_name?: string
          email?: string | null
          gstin?: string | null
          id?: number
          invoice_prefix?: string
          phone?: string | null
          shipment_prefix?: string
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      contacts: {
        Row: {
          created_at: string
          designation: string | null
          email: string | null
          id: string
          is_primary: boolean
          name: string
          organization_id: string
          phone: string | null
          portal_authorized: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          designation?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean
          name: string
          organization_id: string
          phone?: string | null
          portal_authorized?: boolean
        }
        Update: {
          created_at?: string
          designation?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean
          name?: string
          organization_id?: string
          phone?: string | null
          portal_authorized?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_tasks: {
        Row: {
          address: string | null
          created_at: string
          driver_id: string | null
          id: string
          kind: string
          pod_notes: string | null
          pod_receiver: string | null
          pod_signed_at: string | null
          scheduled_at: string | null
          shipment_id: string
          status: string
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          kind?: string
          pod_notes?: string | null
          pod_receiver?: string | null
          pod_signed_at?: string | null
          scheduled_at?: string | null
          shipment_id: string
          status?: string
          vehicle_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          kind?: string
          pod_notes?: string | null
          pod_receiver?: string | null
          pod_signed_at?: string | null
          scheduled_at?: string | null
          shipment_id?: string
          status?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_tasks_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_tasks_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_tasks_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          customer_visible: boolean
          doc_type: string
          file_name: string
          id: string
          shipment_id: string
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_visible?: boolean
          doc_type?: string
          file_name: string
          id?: string
          shipment_id: string
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          customer_visible?: boolean
          doc_type?: string
          file_name?: string
          id?: string
          shipment_id?: string
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          active: boolean
          id: string
          is_demo: boolean
          license_no: string | null
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          is_demo?: boolean
          license_no?: string | null
          name: string
          phone?: string | null
        }
        Update: {
          active?: boolean
          id?: string
          is_demo?: boolean
          license_no?: string | null
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          location_id: string | null
          movement: string
          note: string | null
          pieces: number
          shipment_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          movement: string
          note?: string | null
          pieces?: number
          shipment_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          movement?: string
          note?: string | null
          pieces?: number
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "warehouse_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid: number
          created_at: string
          due_date: string
          id: string
          invoice_no: string
          is_demo: boolean
          issue_date: string
          notes: string | null
          organization_id: string
          shipment_id: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal: number
          tax_amount: number | null
          tax_pct: number
          tax_setting_id: string | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          created_at?: string
          due_date?: string
          id?: string
          invoice_no?: string
          is_demo?: boolean
          issue_date?: string
          notes?: string | null
          organization_id: string
          shipment_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax_amount?: never
          tax_pct?: number
          tax_setting_id?: string | null
          total?: never
        }
        Update: {
          amount_paid?: number
          created_at?: string
          due_date?: string
          id?: string
          invoice_no?: string
          is_demo?: boolean
          issue_date?: string
          notes?: string | null
          organization_id?: string
          shipment_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax_amount?: never
          tax_pct?: number
          tax_setting_id?: string | null
          total?: never
        }
        Relationships: [
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_tax_setting_id_fkey"
            columns: ["tax_setting_id"]
            isOneToOne: false
            referencedRelation: "tax_settings"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          company: string
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          is_demo: boolean
          next_follow_up: string | null
          notes: string | null
          organization_id: string | null
          owner_id: string | null
          phone: string | null
          source: string | null
          stage: string
        }
        ComputedFields: never
        Insert: {
          company: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_demo?: boolean
          next_follow_up?: string | null
          notes?: string | null
          organization_id?: string | null
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          stage?: string
        }
        Update: {
          company?: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_demo?: boolean
          next_follow_up?: string | null
          notes?: string | null
          organization_id?: string | null
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      manifest_items: {
        Row: {
          manifest_id: string
          shipment_id: string
        }
        ComputedFields: never
        Insert: {
          manifest_id: string
          shipment_id: string
        }
        Update: {
          manifest_id?: string
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manifest_items_manifest_id_fkey"
            columns: ["manifest_id"]
            isOneToOne: false
            referencedRelation: "manifests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manifest_items_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      manifests: {
        Row: {
          airline_id: string | null
          created_at: string
          created_by: string | null
          departure_at: string | null
          destination: string
          flight_no: string | null
          handed_over_at: string | null
          handed_over_to: string | null
          id: string
          manifest_no: string
          origin: string
          status: string
        }
        ComputedFields: never
        Insert: {
          airline_id?: string | null
          created_at?: string
          created_by?: string | null
          departure_at?: string | null
          destination: string
          flight_no?: string | null
          handed_over_at?: string | null
          handed_over_to?: string | null
          id?: string
          manifest_no?: string
          origin: string
          status?: string
        }
        Update: {
          airline_id?: string | null
          created_at?: string
          created_by?: string | null
          departure_at?: string | null
          destination?: string
          flight_no?: string | null
          handed_over_at?: string | null
          handed_over_to?: string | null
          id?: string
          manifest_no?: string
          origin?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "manifests_airline_id_fkey"
            columns: ["airline_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manifests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          city: string | null
          code: string | null
          country: string | null
          created_at: string
          credit_days: number
          email: string | null
          gstin: string | null
          id: string
          industry: string | null
          is_demo: boolean
          name: string
          phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          credit_days?: number
          email?: string | null
          gstin?: string | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          name: string
          phone?: string | null
          status?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          credit_days?: number
          email?: string | null
          gstin?: string | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          name?: string
          phone?: string | null
          status?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          invoice_id: string
          method: string
          paid_on: string
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id: string
          method?: string
          paid_on?: string
          reference?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id?: string
          method?: string
          paid_on?: string
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          department_id: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          organization_id: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          organization_id?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          organization_id?: string | null
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          commodity: string | null
          created_at: string
          created_by: string | null
          destination: string
          id: string
          is_demo: boolean
          lead_id: string | null
          notes: string | null
          organization_id: string | null
          origin: string
          parent_quote_id: string | null
          pieces: number
          quote_no: string
          requester_company: string | null
          requester_email: string | null
          requester_name: string | null
          requester_phone: string | null
          service_type_id: string | null
          status: Database["public"]["Enums"]["quote_status"]
          tax_pct: number
          valid_until: string | null
          version: number
          volume_cbm: number
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          commodity?: string | null
          created_at?: string
          created_by?: string | null
          destination: string
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          notes?: string | null
          organization_id?: string | null
          origin: string
          parent_quote_id?: string | null
          pieces?: number
          quote_no?: string
          requester_company?: string | null
          requester_email?: string | null
          requester_name?: string | null
          requester_phone?: string | null
          service_type_id?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          tax_pct?: number
          valid_until?: string | null
          version?: number
          volume_cbm?: number
          weight_kg?: number
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          commodity?: string | null
          created_at?: string
          created_by?: string | null
          destination?: string
          id?: string
          is_demo?: boolean
          lead_id?: string | null
          notes?: string | null
          organization_id?: string | null
          origin?: string
          parent_quote_id?: string | null
          pieces?: number
          quote_no?: string
          requester_company?: string | null
          requester_email?: string | null
          requester_name?: string | null
          requester_phone?: string | null
          service_type_id?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          tax_pct?: number
          valid_until?: string | null
          version?: number
          volume_cbm?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_parent_quote_id_fkey"
            columns: ["parent_quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_cards: {
        Row: {
          created_at: string
          destination: string
          fuel_surcharge_pct: number
          id: string
          is_demo: boolean
          min_charge: number
          min_weight_kg: number
          origin: string
          rate_per_kg: number
          service_type_id: string | null
          valid_from: string
          valid_to: string | null
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination: string
          fuel_surcharge_pct?: number
          id?: string
          is_demo?: boolean
          min_charge?: number
          min_weight_kg?: number
          origin: string
          rate_per_kg: number
          service_type_id?: string | null
          valid_from?: string
          valid_to?: string | null
          vendor_id?: string | null
        }
        Update: {
          created_at?: string
          destination?: string
          fuel_surcharge_pct?: number
          id?: string
          is_demo?: boolean
          min_charge?: number
          min_weight_kg?: number
          origin?: string
          rate_per_kg?: number
          service_type_id?: string | null
          valid_from?: string
          valid_to?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rate_cards_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rate_cards_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          can_read: boolean
          can_write: boolean
          id: string
          module: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          can_read?: boolean
          can_write?: boolean
          id?: string
          module: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          can_read?: boolean
          can_write?: boolean
          id?: string
          module?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      service_types: {
        Row: {
          active: boolean
          description: string | null
          id: string
          mode: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          description?: string | null
          id?: string
          mode?: string
          name: string
        }
        Update: {
          active?: boolean
          description?: string | null
          id?: string
          mode?: string
          name?: string
        }
        Relationships: []
      }
      shipment_events: {
        Row: {
          created_by: string | null
          customer_visible: boolean
          id: string
          location: string | null
          note: string | null
          occurred_at: string
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"] | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          customer_visible?: boolean
          id?: string
          location?: string | null
          note?: string | null
          occurred_at?: string
          shipment_id: string
          status?: Database["public"]["Enums"]["shipment_status"] | null
          title: string
        }
        Update: {
          created_by?: string | null
          customer_visible?: boolean
          id?: string
          location?: string | null
          note?: string | null
          occurred_at?: string
          shipment_id?: string
          status?: Database["public"]["Enums"]["shipment_status"] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_exceptions: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          kind: string
          resolved: boolean
          resolved_at: string | null
          severity: Database["public"]["Enums"]["priority_level"]
          shipment_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          kind?: string
          resolved?: boolean
          resolved_at?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          shipment_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          kind?: string
          resolved?: boolean
          resolved_at?: string | null
          severity?: Database["public"]["Enums"]["priority_level"]
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_exceptions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_exceptions_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          airline_id: string | null
          assigned_to: string | null
          awb_no: string | null
          chargeable_weight_kg: number | null
          commodity: string | null
          consignee_address: string | null
          consignee_name: string | null
          cost: number
          created_at: string
          created_by: string | null
          declared_value: number | null
          delivered_at: string | null
          destination: string
          eta: string | null
          etd: string | null
          flight_no: string | null
          handling_notes: string | null
          hawb_no: string | null
          id: string
          is_demo: boolean
          mawb_no: string | null
          organization_id: string | null
          origin: string
          pickup_date: string | null
          pieces: number
          quote_id: string | null
          reference: string
          revenue: number
          service_type_id: string | null
          shipper_address: string | null
          shipper_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          updated_at: string
          volume_cbm: number
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          airline_id?: string | null
          assigned_to?: string | null
          awb_no?: string | null
          chargeable_weight_kg?: never
          commodity?: string | null
          consignee_address?: string | null
          consignee_name?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          declared_value?: number | null
          delivered_at?: string | null
          destination: string
          eta?: string | null
          etd?: string | null
          flight_no?: string | null
          handling_notes?: string | null
          hawb_no?: string | null
          id?: string
          is_demo?: boolean
          mawb_no?: string | null
          organization_id?: string | null
          origin: string
          pickup_date?: string | null
          pieces?: number
          quote_id?: string | null
          reference?: string
          revenue?: number
          service_type_id?: string | null
          shipper_address?: string | null
          shipper_name?: string | null
          status?: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          volume_cbm?: number
          weight_kg?: number
        }
        Update: {
          airline_id?: string | null
          assigned_to?: string | null
          awb_no?: string | null
          chargeable_weight_kg?: never
          commodity?: string | null
          consignee_address?: string | null
          consignee_name?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          declared_value?: number | null
          delivered_at?: string | null
          destination?: string
          eta?: string | null
          etd?: string | null
          flight_no?: string | null
          handling_notes?: string | null
          hawb_no?: string | null
          id?: string
          is_demo?: boolean
          mawb_no?: string | null
          organization_id?: string | null
          origin?: string
          pickup_date?: string | null
          pieces?: number
          quote_id?: string | null
          reference?: string
          revenue?: number
          service_type_id?: string | null
          shipper_address?: string | null
          shipper_name?: string | null
          status?: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          volume_cbm?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "shipments_airline_id_fkey"
            columns: ["airline_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_service_type_id_fkey"
            columns: ["service_type_id"]
            isOneToOne: false
            referencedRelation: "service_types"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_settings: {
        Row: {
          active: boolean
          id: string
          is_default: boolean
          name: string
          notes: string | null
          rate_pct: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          is_default?: boolean
          name: string
          notes?: string | null
          rate_pct: number
        }
        Update: {
          active?: boolean
          id?: string
          is_default?: boolean
          name?: string
          notes?: string | null
          rate_pct?: number
        }
        Relationships: []
      }
      ticket_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          internal: boolean
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          internal?: boolean
          ticket_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          internal?: boolean
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_comments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          assigned_to: string | null
          claim_amount: number | null
          created_at: string
          description: string | null
          id: string
          kind: string
          organization_id: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          raised_by: string | null
          shipment_id: string | null
          sla_due_at: string | null
          status: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_no: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          claim_amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          organization_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          raised_by?: string | null
          shipment_id?: string | null
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_no?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          claim_amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          organization_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          raised_by?: string | null
          shipment_id?: string | null
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject?: string
          ticket_no?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_raised_by_fkey"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          capacity_kg: number | null
          id: string
          is_demo: boolean
          kind: string | null
          reg_no: string
          status: string
        }
        ComputedFields: never
        Insert: {
          capacity_kg?: number | null
          id?: string
          is_demo?: boolean
          kind?: string | null
          reg_no: string
          status?: string
        }
        Update: {
          capacity_kg?: number | null
          id?: string
          is_demo?: boolean
          kind?: string | null
          reg_no?: string
          status?: string
        }
        Relationships: []
      }
      vendor_bills: {
        Row: {
          amount: number
          bill_date: string
          bill_no: string
          created_at: string
          due_date: string | null
          id: string
          paid: boolean
          shipment_id: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bill_date?: string
          bill_no: string
          created_at?: string
          due_date?: string | null
          id?: string
          paid?: boolean
          shipment_id?: string | null
          vendor_id: string
        }
        Update: {
          amount?: number
          bill_date?: string
          bill_no?: string
          created_at?: string
          due_date?: string | null
          id?: string
          paid?: boolean
          shipment_id?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_bills_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_bills_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          city: string | null
          code: string | null
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          is_demo: boolean
          kind: string
          name: string
          notes: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          code?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          name: string
          notes?: string | null
          phone?: string | null
        }
        Update: {
          city?: string | null
          code?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          name?: string
          notes?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      warehouse_locations: {
        Row: {
          capacity_kg: number | null
          code: string
          description: string | null
          id: string
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          capacity_kg?: number | null
          code: string
          description?: string | null
          id?: string
          zone?: string | null
        }
        Update: {
          capacity_kg?: number | null
          code?: string
          description?: string | null
          id?: string
          zone?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      public_company_settings: {
        Row: {
          company_name: string | null
          email: string | null
          phone: string | null
          tagline: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          email?: string | null
          phone?: string | null
          tagline?: string | null
        }
        Update: {
          company_name?: string | null
          email?: string | null
          phone?: string | null
          tagline?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      submit_contact_message: {
        Args: {
          _email: string
          _message: string
          _name: string
          _phone: string
        }
        Returns: undefined
      }
      submit_quote_request: {
        Args: {
          _commodity: string
          _company: string
          _destination: string
          _email: string
          _name: string
          _notes: string
          _origin: string
          _phone: string
          _pieces: number
          _weight: number
        }
        Returns: string
      }
      track_shipment: { Args: { _ref: string }; Returns: Json }
      user_org: { Args: { _user_id: string }; Returns: string }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "administrator"
        | "operations_manager"
        | "booking_executive"
        | "warehouse"
        | "dispatch_manager"
        | "finance"
        | "sales"
        | "support"
        | "customer"
      invoice_status:
        | "draft"
        | "issued"
        | "partially_paid"
        | "paid"
        | "overdue"
        | "void"
      priority_level: "low" | "medium" | "high" | "urgent"
      quote_status:
        | "requested"
        | "draft"
        | "pending_approval"
        | "approved"
        | "sent"
        | "accepted"
        | "rejected"
        | "expired"
        | "converted"
      shipment_status:
        | "booked"
        | "cargo_accepted"
        | "screened"
        | "manifested"
        | "handed_over"
        | "in_transit"
        | "arrived"
        | "customs_cleared"
        | "out_for_delivery"
        | "delivered"
        | "invoiced"
        | "closed"
        | "on_hold"
        | "cancelled"
      ticket_status:
        | "open"
        | "in_progress"
        | "waiting_customer"
        | "resolved"
        | "closed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "administrator",
        "operations_manager",
        "booking_executive",
        "warehouse",
        "dispatch_manager",
        "finance",
        "sales",
        "support",
        "customer",
      ],
      invoice_status: [
        "draft",
        "issued",
        "partially_paid",
        "paid",
        "overdue",
        "void",
      ],
      priority_level: ["low", "medium", "high", "urgent"],
      quote_status: [
        "requested",
        "draft",
        "pending_approval",
        "approved",
        "sent",
        "accepted",
        "rejected",
        "expired",
        "converted",
      ],
      shipment_status: [
        "booked",
        "cargo_accepted",
        "screened",
        "manifested",
        "handed_over",
        "in_transit",
        "arrived",
        "customs_cleared",
        "out_for_delivery",
        "delivered",
        "invoiced",
        "closed",
        "on_hold",
        "cancelled",
      ],
      ticket_status: [
        "open",
        "in_progress",
        "waiting_customer",
        "resolved",
        "closed",
      ],
    },
  },
} as const
