export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
    public: {
        Tables: {
            calendar_entries: {
                Row: {
                    ends_at: string
                    expires_at: string | null
                    id: number
                    note: string | null
                    starts_at: string
                    status: string
                }
                ComputedFields: never
                Insert: {
                    ends_at: string
                    expires_at?: string | null
                    id?: never
                    note?: string | null
                    starts_at: string
                    status: string
                }
                Update: {
                    ends_at?: string
                    expires_at?: string | null
                    id?: never
                    note?: string | null
                    starts_at?: string
                    status?: string
                }
                Relationships: []
            }
            changed_days: {
                Row: {
                    closes: number | null
                    day: string
                    opens: number | null
                }
                ComputedFields: never
                Insert: {
                    closes?: number | null
                    day: string
                    opens?: number | null
                }
                Update: {
                    closes?: number | null
                    day?: string
                    opens?: number | null
                }
                Relationships: []
            }
            clients: {
                Row: {
                    account_id: string | null
                    email: string | null
                    id: number
                    name: string | null
                    phone: string | null
                }
                ComputedFields: never
                Insert: {
                    account_id?: string | null
                    email?: string | null
                    id?: never
                    name?: string | null
                    phone?: string | null
                }
                Update: {
                    account_id?: string | null
                    email?: string | null
                    id?: never
                    name?: string | null
                    phone?: string | null
                }
                Relationships: []
            }
            visit_emails: {
                Row: {
                    attempts: number
                    claimed_at: string | null
                    entry_id: number
                    gave_up_at: string | null
                    id: number
                    kind: string
                    sent_at: string | null
                }
                ComputedFields: never
                Insert: {
                    attempts?: number
                    claimed_at?: string | null
                    entry_id: number
                    gave_up_at?: string | null
                    id?: never
                    kind: string
                    sent_at?: string | null
                }
                Update: {
                    attempts?: number
                    claimed_at?: string | null
                    entry_id?: number
                    gave_up_at?: string | null
                    id?: never
                    kind?: string
                    sent_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: 'visit_emails_entry_id_fkey'
                        columns: ['entry_id']
                        isOneToOne: false
                        referencedRelation: 'visits'
                        referencedColumns: ['entry_id']
                    },
                ]
            }
            visit_photos: {
                Row: {
                    account_id: string | null
                    added_at: string
                    entry_id: number | null
                    id: string
                    position: number | null
                }
                ComputedFields: never
                Insert: {
                    account_id?: string | null
                    added_at: string
                    entry_id?: number | null
                    id: string
                    position?: number | null
                }
                Update: {
                    account_id?: string | null
                    added_at?: string
                    entry_id?: number | null
                    id?: string
                    position?: number | null
                }
                Relationships: [
                    {
                        foreignKeyName: 'visit_photos_entry_id_fkey'
                        columns: ['entry_id']
                        isOneToOne: false
                        referencedRelation: 'visits'
                        referencedColumns: ['entry_id']
                    },
                ]
            }
            visits: {
                Row: {
                    cancel_message: string | null
                    client_id: number | null
                    decline_message: string | null
                    entry_id: number
                    in_booksy: boolean
                    items: NonNullable<Json>
                    language: string
                    message: string | null
                    price: number
                    request_key: string | null
                    requested_at: string
                }
                ComputedFields: never
                Insert: {
                    cancel_message?: string | null
                    client_id?: number | null
                    decline_message?: string | null
                    entry_id: number
                    in_booksy?: boolean
                    items: NonNullable<Json>
                    language: string
                    message?: string | null
                    price: number
                    request_key?: string | null
                    requested_at: string
                }
                Update: {
                    cancel_message?: string | null
                    client_id?: number | null
                    decline_message?: string | null
                    entry_id?: number
                    in_booksy?: boolean
                    items?: NonNullable<Json>
                    language?: string
                    message?: string | null
                    price?: number
                    request_key?: string | null
                    requested_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: 'visits_client_id_fkey'
                        columns: ['client_id']
                        isOneToOne: false
                        referencedRelation: 'clients'
                        referencedColumns: ['id']
                    },
                    {
                        foreignKeyName: 'visits_entry_id_fkey'
                        columns: ['entry_id']
                        isOneToOne: true
                        referencedRelation: 'calendar_entries'
                        referencedColumns: ['id']
                    },
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            add_photos: {
                Args: {
                    account: string
                    most_unsent: number
                    photos: string[]
                    requested_at: string
                }
                Returns: boolean
            }
            add_visit: {
                Args: {
                    added_at: string
                    chosen_items: Json
                    client_email: string
                    client_language: string
                    client_name: string
                    client_phone: string
                    known_client: number
                    total_price: number
                    visit_minutes: number
                    visit_start: string
                }
                Returns: Json
            }
            cancel_visit: {
                Args: { cancelled_at: string; entry: number; message_to_client: string }
                Returns: Json
            }
            claim_visit_emails: {
                Args: { only_email?: number; only_entry?: number; seen_at: string }
                Returns: {
                    attempts: number
                    claimed_at: string | null
                    entry_id: number
                    gave_up_at: string | null
                    id: number
                    kind: string
                    sent_at: string | null
                }[]
                SetofOptions: {
                    from: '*'
                    to: 'visit_emails'
                    isOneToOne: false
                    isSetofReturn: true
                }
            }
            confirm_request: {
                Args: { answered_at: string; entry: number; visit_minutes: number }
                Returns: Json
            }
            decline_request: {
                Args: { answered_at: string; entry: number; message_to_client: string }
                Returns: Json
            }
            entries_in_the_way: {
                Args: { moved_entry: number; period: unknown; seen_at: string }
                Returns: Json
            }
            expire_requests: { Args: { period: unknown; seen_at: string }; Returns: undefined }
            find_clients: {
                Args: { client_email: string; client_phone: string }
                Returns: {
                    email: string
                    has_confirmed_email: boolean
                    id: number
                    name: string
                    phone: string
                }[]
            }
            forget_clients: { Args: { forgotten: number[] }; Returns: undefined }
            is_outdated: {
                Args: {
                    entry: Omit<
                        Database['public']['Tables']['calendar_entries']['Row'],
                        Database['public']['Tables']['calendar_entries']['ComputedFields']
                    >
                    kind: string
                    seen_at: string
                }
                Returns: boolean
            }
            move_visit: {
                Args: { entry: number; moved_at: string; new_start: string }
                Returns: Json
            }
            ping: { Args: Record<PropertyKey, never>; Returns: boolean }
            remove_client: { Args: { client: number; removed_at: string }; Returns: Json }
            remove_old_clients: { Args: { kept_for: string; seen_at: string }; Returns: undefined }
            request_visit: {
                Args: {
                    account: string
                    chosen_items: Json
                    chosen_photos?: string[]
                    client_email: string
                    client_language: string
                    client_message: string
                    client_name: string
                    client_phone: string
                    hold_until: string
                    key: string
                    sent_at: string
                    total_price: number
                    upcoming_limit: number
                    visit_minutes: number
                    visit_start: string
                }
                Returns: Json
            }
            save_block: {
                Args: {
                    block_end: string
                    block_note: string
                    block_start: string
                    entry: number
                    saved_at: string
                }
                Returns: Json
            }
            start_hourly_job: {
                Args: {
                    most_emails: number
                    remind_at: string
                    salon_zone: string
                    seen_at: string
                    unanswered_for: string
                }
                Returns: Json
            }
            take_unused_photos: { Args: { most: number; unsent_since?: string }; Returns: string[] }
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
    DefaultSchemaTableNameOrOptions extends
        | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends (DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
        ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
              DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
        : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
          DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
          Row: infer R
      }
        ? R
        : never
    : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
            DefaultSchema['Views'])
      ? (DefaultSchema['Tables'] &
            DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
            Row: infer R
        }
          ? R
          : never
      : never

export type TablesInsert<
    DefaultSchemaTableNameOrOptions extends
        | keyof DefaultSchema['Tables']
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends (DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
        : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
          Insert: infer I
      }
        ? I
        : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
      ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
            Insert: infer I
        }
          ? I
          : never
      : never

export type TablesUpdate<
    DefaultSchemaTableNameOrOptions extends
        | keyof DefaultSchema['Tables']
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends (DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
        : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
          Update: infer U
      }
        ? U
        : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
      ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
            Update: infer U
        }
          ? U
          : never
      : never

export type Enums<
    DefaultSchemaEnumNameOrOptions extends
        | keyof DefaultSchema['Enums']
        | { schema: keyof DatabaseWithoutInternals },
    EnumName extends (DefaultSchemaEnumNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
        : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
    : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
      ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
      : never

export type CompositeTypes<
    PublicCompositeTypeNameOrOptions extends
        | keyof DefaultSchema['CompositeTypes']
        | { schema: keyof DatabaseWithoutInternals },
    CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
        ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
        : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
    : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
      ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
      : never

export const Constants = {
    public: {
        Enums: {},
    },
} as const
