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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      abilities: {
        Row: {
          ability_key: string
          ability_type: string
          accuracy_stat: string | null
          activation_mode: string
          admin_notes: string | null
          amount_calc: Json | null
          applied_status: string | null
          base_ability_id: string
          calc_version: number
          class_scale: number
          combat_text: NonNullable<Json>
          cp_cost: number
          cp_reserve_pct: number | null
          created_at: string
          damage_type: string | null
          description: string
          duration_calc: Json | null
          effect_config: NonNullable<Json>
          id: string
          interval_ms: number | null
          label: string
          mechanic_calcs: NonNullable<Json>
          mechanic_key: string
          on_hit_effect: Json | null
          primary_attribute: string | null
          secondary_attribute: string | null
          status: string
          status_application_enabled: boolean
          status_chance_pct: number | null
          status_trigger: string | null
          target_type: string
          tooltip: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          ability_type?: string
          accuracy_stat?: string | null
          activation_mode?: string
          admin_notes?: string | null
          amount_calc?: Json | null
          applied_status?: string | null
          base_ability_id: string
          calc_version?: number
          class_scale?: number
          combat_text?: NonNullable<Json>
          cp_cost?: number
          cp_reserve_pct?: number | null
          created_at?: string
          damage_type?: string | null
          description?: string
          duration_calc?: Json | null
          effect_config?: NonNullable<Json>
          id?: string
          interval_ms?: number | null
          label: string
          mechanic_calcs?: NonNullable<Json>
          mechanic_key: string
          on_hit_effect?: Json | null
          primary_attribute?: string | null
          secondary_attribute?: string | null
          status?: string
          status_application_enabled?: boolean
          status_chance_pct?: number | null
          status_trigger?: string | null
          target_type?: string
          tooltip?: string
          updated_at?: string
        }
        Update: {
          ability_key?: string
          ability_type?: string
          accuracy_stat?: string | null
          activation_mode?: string
          admin_notes?: string | null
          amount_calc?: Json | null
          applied_status?: string | null
          base_ability_id?: string
          calc_version?: number
          class_scale?: number
          combat_text?: NonNullable<Json>
          cp_cost?: number
          cp_reserve_pct?: number | null
          created_at?: string
          damage_type?: string | null
          description?: string
          duration_calc?: Json | null
          effect_config?: NonNullable<Json>
          id?: string
          interval_ms?: number | null
          label?: string
          mechanic_calcs?: NonNullable<Json>
          mechanic_key?: string
          on_hit_effect?: Json | null
          primary_attribute?: string | null
          secondary_attribute?: string | null
          status?: string
          status_application_enabled?: boolean
          status_chance_pct?: number | null
          status_trigger?: string | null
          target_type?: string
          tooltip?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "abilities_base_ability_id_fkey"
            columns: ["base_ability_id"]
            isOneToOne: false
            referencedRelation: "base_abilities"
            referencedColumns: ["id"]
          },
        ]
      }
      active_effects: {
        Row: {
          created_at: string
          damage_per_tick: number
          effect_type: string
          expires_at: number
          id: string
          lifetime: string
          magnitude: number | null
          mechanic: string | null
          next_tick_at: number | null
          node_id: string
          params: NonNullable<Json>
          params_version: number
          remaining: number | null
          session_id: string | null
          source_ability_key: string | null
          source_id: string
          stacks: number
          started_at: number | null
          target_id: string
          tick_rate_ms: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          damage_per_tick: number
          effect_type: string
          expires_at: number
          id?: string
          lifetime?: string
          magnitude?: number | null
          mechanic?: string | null
          next_tick_at?: number | null
          node_id: string
          params?: NonNullable<Json>
          params_version?: number
          remaining?: number | null
          session_id?: string | null
          source_ability_key?: string | null
          source_id: string
          stacks?: number
          started_at?: number | null
          target_id: string
          tick_rate_ms?: number
        }
        Update: {
          created_at?: string
          damage_per_tick?: number
          effect_type?: string
          expires_at?: number
          id?: string
          lifetime?: string
          magnitude?: number | null
          mechanic?: string | null
          next_tick_at?: number | null
          node_id?: string
          params?: NonNullable<Json>
          params_version?: number
          remaining?: number | null
          session_id?: string | null
          source_ability_key?: string | null
          source_id?: string
          stacks?: number
          started_at?: number | null
          target_id?: string
          tick_rate_ms?: number
        }
        Relationships: []
      }
      admin_adjacent_node_request: {
        Row: {
          caller_id: string
          created_at: string
          direction: string | null
          expected_parent_connections: Json | null
          node_fields: Json | null
          parent_node_id: string | null
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          created_at?: string
          direction?: string | null
          expected_parent_connections?: Json | null
          node_fields?: Json | null
          parent_node_id?: string | null
          request_id: string
          result?: Json | null
        }
        Update: {
          caller_id?: string
          created_at?: string
          direction?: string | null
          expected_parent_connections?: Json | null
          node_fields?: Json | null
          parent_node_id?: string | null
          request_id?: string
          result?: Json | null
        }
        Relationships: []
      }
      admin_area_type_rename_request: {
        Row: {
          caller_id: string
          color: string
          created_at: string
          request_id: string
          result: Json | null
          source_name: string
          target_name: string
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          color: string
          created_at?: string
          request_id: string
          result?: Json | null
          source_name: string
          target_name: string
        }
        Update: {
          caller_id?: string
          color?: string
          created_at?: string
          request_id?: string
          result?: Json | null
          source_name?: string
          target_name?: string
        }
        Relationships: []
      }
      admin_batch_node_request: {
        Row: {
          caller_id: string
          created_at: string
          mutations: Json | null
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          created_at?: string
          mutations?: Json | null
          request_id: string
          result?: Json | null
        }
        Update: {
          caller_id?: string
          created_at?: string
          mutations?: Json | null
          request_id?: string
          result?: Json | null
        }
        Relationships: []
      }
      admin_loot_table_request: {
        Row: {
          caller_id: string
          created_at: string
          desired_entries: NonNullable<Json>
          desired_name: string | null
          expected_creature_ids: NonNullable<Json>
          expected_entries: NonNullable<Json>
          expected_table: Json | null
          loot_table_id: string | null
          operation: string
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          created_at?: string
          desired_entries: NonNullable<Json>
          desired_name?: string | null
          expected_creature_ids: NonNullable<Json>
          expected_entries: NonNullable<Json>
          expected_table?: Json | null
          loot_table_id?: string | null
          operation: string
          request_id: string
          result?: Json | null
        }
        Update: {
          caller_id?: string
          created_at?: string
          desired_entries?: NonNullable<Json>
          desired_name?: string | null
          expected_creature_ids?: NonNullable<Json>
          expected_entries?: NonNullable<Json>
          expected_table?: Json | null
          loot_table_id?: string | null
          operation?: string
          request_id?: string
          result?: Json | null
        }
        Relationships: []
      }
      admin_material_grant_log: {
        Row: {
          actor_id: string
          actor_role: string
          amount: number
          balance_after: number
          balance_before: number
          character_id: string
          created_at: string
          expires_at: string
          material_key: string
          policy_version: number
          reason: string
          request_id: string
          self_grant: boolean
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_role: string
          amount: number
          balance_after: number
          balance_before: number
          character_id: string
          created_at?: string
          expires_at?: string
          material_key: string
          policy_version?: number
          reason: string
          request_id: string
          self_grant: boolean
        }
        Update: {
          actor_id?: string
          actor_role?: string
          amount?: number
          balance_after?: number
          balance_before?: number
          character_id?: string
          created_at?: string
          expires_at?: string
          material_key?: string
          policy_version?: number
          reason?: string
          request_id?: string
          self_grant?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "admin_material_grant_log_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "admin_material_grant_replay"
            referencedColumns: ["request_id"]
          },
        ]
      }
      admin_material_grant_replay: {
        Row: {
          request_digest: string
          request_id: string
          self_grant: boolean
        }
        ComputedFields: never
        Insert: {
          request_digest: string
          request_id: string
          self_grant: boolean
        }
        Update: {
          request_digest?: string
          request_id?: string
          self_grant?: boolean
        }
        Relationships: []
      }
      admin_node_connection_request: {
        Row: {
          caller_id: string
          created_at: string
          desired_direction: string | null
          desired_hidden: boolean | null
          desired_source_directional_metadata: NonNullable<Json>
          expected_source_entry: NonNullable<Json>
          expected_target_entry: NonNullable<Json>
          operation: string
          request_id: string
          result: Json | null
          source_node_id: string
          target_node_id: string
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          created_at?: string
          desired_direction?: string | null
          desired_hidden?: boolean | null
          desired_source_directional_metadata: NonNullable<Json>
          expected_source_entry: NonNullable<Json>
          expected_target_entry: NonNullable<Json>
          operation: string
          request_id: string
          result?: Json | null
          source_node_id: string
          target_node_id: string
        }
        Update: {
          caller_id?: string
          created_at?: string
          desired_direction?: string | null
          desired_hidden?: boolean | null
          desired_source_directional_metadata?: NonNullable<Json>
          expected_source_entry?: NonNullable<Json>
          expected_target_entry?: NonNullable<Json>
          operation?: string
          request_id?: string
          result?: Json | null
          source_node_id?: string
          target_node_id?: string
        }
        Relationships: []
      }
      admin_region_creation_request: {
        Row: {
          caller_id: string
          create_initial_node: boolean | null
          created_at: string
          max_level: number | null
          min_level: number | null
          region_description: string | null
          region_name: string | null
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          create_initial_node?: boolean | null
          created_at?: string
          max_level?: number | null
          min_level?: number | null
          region_description?: string | null
          region_name?: string | null
          request_id: string
          result?: Json | null
        }
        Update: {
          caller_id?: string
          create_initial_node?: boolean | null
          created_at?: string
          max_level?: number | null
          min_level?: number | null
          region_description?: string | null
          region_name?: string | null
          request_id?: string
          result?: Json | null
        }
        Relationships: []
      }
      admin_respec_award_log: {
        Row: {
          actor_id: string
          amount: number
          character_id: string
          created_at: string
          expires_at: string
          reason: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          amount: number
          character_id: string
          created_at?: string
          expires_at?: string
          reason: string
          request_id: string
        }
        Update: {
          actor_id?: string
          amount?: number
          character_id?: string
          created_at?: string
          expires_at?: string
          reason?: string
          request_id?: string
        }
        Relationships: []
      }
      ai_credit_drain_item_log: {
        Row: {
          area_id: string | null
          created_at: string
          error: string | null
          id: string
          node_id: string | null
          run_id: string
          status: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          node_id?: string | null
          run_id: string
          status: string
          target_type?: string
        }
        Update: {
          area_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          node_id?: string | null
          run_id?: string
          status?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_drain_item_log_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_drain_log"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_drain_log: {
        Row: {
          cap: number
          generated_count: number
          id: string
          notes: string | null
          run_finished_at: string | null
          run_started_at: string
          stop_reason: string
        }
        ComputedFields: never
        Insert: {
          cap?: number
          generated_count?: number
          id?: string
          notes?: string | null
          run_finished_at?: string | null
          run_started_at?: string
          stop_reason?: string
        }
        Update: {
          cap?: number
          generated_count?: number
          id?: string
          notes?: string | null
          run_finished_at?: string | null
          run_started_at?: string
          stop_reason?: string
        }
        Relationships: []
      }
      app_secrets: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      appearance_entries: {
        Row: {
          asset_url: string
          created_at: string
          display_name: string
          id: string
          is_shared: boolean
          layer_order: number | null
          material: string
          occludes: string[]
          prompt_notes: string
          slot: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_url?: string
          created_at?: string
          display_name?: string
          id?: string
          is_shared?: boolean
          layer_order?: number | null
          material?: string
          occludes?: string[]
          prompt_notes?: string
          slot: string
          tier?: string
          updated_at?: string
        }
        Update: {
          asset_url?: string
          created_at?: string
          display_name?: string
          id?: string
          is_shared?: boolean
          layer_order?: number | null
          material?: string
          occludes?: string[]
          prompt_notes?: string
          slot?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      applied_statuses: {
        Row: {
          admin_notes: string | null
          classification: string
          created_at: string
          default_damage_type: string | null
          duration: NonNullable<Json>
          effect_type: string
          is_periodic: boolean | null
          key: string
          label: string
          magnitude: NonNullable<Json>
          modifier: Json | null
          stack_noun: string
          stacks: NonNullable<Json>
          tick_interval_ms: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          classification?: string
          created_at?: string
          default_damage_type?: string | null
          duration?: NonNullable<Json>
          effect_type: string
          is_periodic?: never
          key: string
          label: string
          magnitude?: NonNullable<Json>
          modifier?: Json | null
          stack_noun?: string
          stacks?: NonNullable<Json>
          tick_interval_ms?: number | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          classification?: string
          created_at?: string
          default_damage_type?: string | null
          duration?: NonNullable<Json>
          effect_type?: string
          is_periodic?: never
          key?: string
          label?: string
          magnitude?: NonNullable<Json>
          modifier?: Json | null
          stack_noun?: string
          stacks?: NonNullable<Json>
          tick_interval_ms?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      area_types: {
        Row: {
          color: string
          created_at: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          name?: string
        }
        Relationships: []
      }
      areas: {
        Row: {
          area_type: string
          created_at: string
          creature_types: string
          description: string
          flavor_text: string
          id: string
          illustration_metadata: Json | null
          illustration_url: string | null
          max_level: number
          min_level: number
          name: string
          region_id: string
        }
        ComputedFields: never
        Insert: {
          area_type?: string
          created_at?: string
          creature_types?: string
          description?: string
          flavor_text?: string
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          max_level?: number
          min_level?: number
          name: string
          region_id: string
        }
        Update: {
          area_type?: string
          created_at?: string
          creature_types?: string
          description?: string
          flavor_text?: string
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          max_level?: number
          min_level?: number
          name?: string
          region_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areas_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      base_abilities: {
        Row: {
          activation_mode: string
          admin_notes: string | null
          allowed_target_types: string[]
          amount_calc: Json | null
          base_key: string
          capabilities: NonNullable<Json>
          cp_cost: number | null
          cp_reserve_pct: number | null
          created_at: string
          default_target_type: string
          description: string
          duration_calc: Json | null
          effect_config: NonNullable<Json>
          id: string
          interval_ms: number | null
          label: string
          mechanic_calcs: NonNullable<Json>
          mechanic_key: string
          on_hit_allowed: string[]
          status: string
          supports_secondary_scaling: boolean
          target_type: string | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activation_mode?: string
          admin_notes?: string | null
          allowed_target_types?: string[]
          amount_calc?: Json | null
          base_key: string
          capabilities?: NonNullable<Json>
          cp_cost?: number | null
          cp_reserve_pct?: number | null
          created_at?: string
          default_target_type?: string
          description?: string
          duration_calc?: Json | null
          effect_config?: NonNullable<Json>
          id?: string
          interval_ms?: number | null
          label: string
          mechanic_calcs?: NonNullable<Json>
          mechanic_key: string
          on_hit_allowed?: string[]
          status?: string
          supports_secondary_scaling?: boolean
          target_type?: string | null
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          activation_mode?: string
          admin_notes?: string | null
          allowed_target_types?: string[]
          amount_calc?: Json | null
          base_key?: string
          capabilities?: NonNullable<Json>
          cp_cost?: number | null
          cp_reserve_pct?: number | null
          created_at?: string
          default_target_type?: string
          description?: string
          duration_calc?: Json | null
          effect_config?: NonNullable<Json>
          id?: string
          interval_ms?: number | null
          label?: string
          mechanic_calcs?: NonNullable<Json>
          mechanic_key?: string
          on_hit_allowed?: string[]
          status?: string
          supports_secondary_scaling?: boolean
          target_type?: string | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      boss_ability: {
        Row: {
          ability_key: string
          amount_calc: Json | null
          created_at: string
          creature_id: string
          damage_type: string | null
          effect: Json | null
          id: string
          label: string | null
          magnitude: number | null
          resolution_text: string | null
          targeting: string
          telegraph_text: string | null
          updated_at: string
          weight: number
          windup_ticks: number
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          amount_calc?: Json | null
          created_at?: string
          creature_id: string
          damage_type?: string | null
          effect?: Json | null
          id?: string
          label?: string | null
          magnitude?: number | null
          resolution_text?: string | null
          targeting?: string
          telegraph_text?: string | null
          updated_at?: string
          weight?: number
          windup_ticks?: number
        }
        Update: {
          ability_key?: string
          amount_calc?: Json | null
          created_at?: string
          creature_id?: string
          damage_type?: string | null
          effect?: Json | null
          id?: string
          label?: string | null
          magnitude?: number | null
          resolution_text?: string | null
          targeting?: string
          telegraph_text?: string | null
          updated_at?: string
          weight?: number
          windup_ticks?: number
        }
        Relationships: [
          {
            foreignKeyName: "boss_ability_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
        ]
      }
      character_ability_loadout: {
        Row: {
          ability_id: string
          character_id: string
          created_at: string
          role_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ability_id: string
          character_id: string
          created_at?: string
          role_id: string
          updated_at?: string
        }
        Update: {
          ability_id?: string
          character_id?: string
          created_at?: string
          role_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_ability_loadout_ability_id_fkey"
            columns: ["ability_id"]
            isOneToOne: false
            referencedRelation: "abilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_ability_loadout_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_ability_loadout_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "class_ability_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      character_class_bonds: {
        Row: {
          bond: number
          character_id: string
          class: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bond?: number
          character_id: string
          class: string
          updated_at?: string
        }
        Update: {
          bond?: number
          character_id?: string
          class?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_class_bonds_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_class_bonds_class_fkey"
            columns: ["class"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["class_key"]
          },
        ]
      }
      character_creation_log: {
        Row: {
          actor_id: string | null
          created_at: string
          detailed_receipt: Json | null
          details_expires_at: string
          log_id: string
          payload_digest: string | null
          payload_version: number | null
          replay_status: string
          request_id: string | null
          result_character_id: string | null
          target_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at: string
          detailed_receipt?: Json | null
          details_expires_at: string
          log_id: string
          payload_digest?: string | null
          payload_version?: number | null
          replay_status: string
          request_id?: string | null
          result_character_id?: string | null
          target_account_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          detailed_receipt?: Json | null
          details_expires_at?: string
          log_id?: string
          payload_digest?: string | null
          payload_version?: number | null
          replay_status?: string
          request_id?: string | null
          result_character_id?: string | null
          target_account_id?: string | null
        }
        Relationships: []
      }
      character_creation_origin: {
        Row: {
          applied_snapshot: NonNullable<Json>
          character_id: string
          class_version: string
          created_at: string
          creation_version: string
          formula_version: string
          race_version: string
          snapshot_schema_version: number
        }
        ComputedFields: never
        Insert: {
          applied_snapshot: NonNullable<Json>
          character_id: string
          class_version: string
          created_at: string
          creation_version: string
          formula_version: string
          race_version: string
          snapshot_schema_version: number
        }
        Update: {
          applied_snapshot?: NonNullable<Json>
          character_id?: string
          class_version?: string
          created_at?: string
          creation_version?: string
          formula_version?: string
          race_version?: string
          snapshot_schema_version?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_creation_origin_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_familiarity_award: {
        Row: {
          announced_at: string | null
          character_id: string
          config_version: number
          created_at: string
          creature_id: string
          encounter_id: string
          family_id: string | null
          family_new_rank: number
          family_old_rank: number
          family_remainder_after: number | null
          family_remainder_before: number | null
          family_xp: number
          family_xp_exact: number | null
          id: string
          learning_multiplier: number | null
          learning_wis: number | null
          reward_claim_id: string
          spawn_seq: number
          species_id: string | null
          species_new_rank: number
          species_old_rank: number
          species_remainder_after: number | null
          species_remainder_before: number | null
          species_xp: number
          species_xp_exact: number | null
        }
        ComputedFields: never
        Insert: {
          announced_at?: string | null
          character_id: string
          config_version: number
          created_at?: string
          creature_id: string
          encounter_id: string
          family_id?: string | null
          family_new_rank: number
          family_old_rank: number
          family_remainder_after?: number | null
          family_remainder_before?: number | null
          family_xp: number
          family_xp_exact?: number | null
          id?: string
          learning_multiplier?: number | null
          learning_wis?: number | null
          reward_claim_id: string
          spawn_seq: number
          species_id?: string | null
          species_new_rank: number
          species_old_rank: number
          species_remainder_after?: number | null
          species_remainder_before?: number | null
          species_xp: number
          species_xp_exact?: number | null
        }
        Update: {
          announced_at?: string | null
          character_id?: string
          config_version?: number
          created_at?: string
          creature_id?: string
          encounter_id?: string
          family_id?: string | null
          family_new_rank?: number
          family_old_rank?: number
          family_remainder_after?: number | null
          family_remainder_before?: number | null
          family_xp?: number
          family_xp_exact?: number | null
          id?: string
          learning_multiplier?: number | null
          learning_wis?: number | null
          reward_claim_id?: string
          spawn_seq?: number
          species_id?: string | null
          species_new_rank?: number
          species_old_rank?: number
          species_remainder_after?: number | null
          species_remainder_before?: number | null
          species_xp?: number
          species_xp_exact?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "character_familiarity_award_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_familiarity_award_reward_claim_id_fkey"
            columns: ["reward_claim_id"]
            isOneToOne: true
            referencedRelation: "node_reward_claim"
            referencedColumns: ["id"]
          },
        ]
      }
      character_family_familiarity: {
        Row: {
          character_id: string
          experience: number
          family_id: string
          first_at: string
          highest_level: number | null
          last_at: string
          last_creature_id: string | null
          last_creature_name: string | null
          learning_remainder: number
          lowest_level: number | null
          victories: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          experience?: number
          family_id: string
          first_at?: string
          highest_level?: number | null
          last_at?: string
          last_creature_id?: string | null
          last_creature_name?: string | null
          learning_remainder?: number
          lowest_level?: number | null
          victories?: number
        }
        Update: {
          character_id?: string
          experience?: number
          family_id?: string
          first_at?: string
          highest_level?: number | null
          last_at?: string
          last_creature_id?: string | null
          last_creature_name?: string | null
          learning_remainder?: number
          lowest_level?: number | null
          victories?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_family_familiarity_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_family_familiarity_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "creature_families"
            referencedColumns: ["id"]
          },
        ]
      }
      character_family_species: {
        Row: {
          character_id: string
          family_id: string
          first_at: string
          last_at: string
          species_id: string
          victories: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          family_id: string
          first_at?: string
          last_at?: string
          species_id: string
          victories?: number
        }
        Update: {
          character_id?: string
          family_id?: string
          first_at?: string
          last_at?: string
          species_id?: string
          victories?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_family_species_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_family_species_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "creature_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_family_species_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "creature_species"
            referencedColumns: ["id"]
          },
        ]
      }
      character_guide_reads: {
        Row: {
          character_id: string
          entry_id: string
          read_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          entry_id: string
          read_at?: string
        }
        Update: {
          character_id?: string
          entry_id?: string
          read_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_guide_reads_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_guide_reads_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "guide_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      character_inventory: {
        Row: {
          applied_gems: NonNullable<Json>
          character_id: string
          crafted_level: number | null
          created_at: string
          current_durability: number
          equipped_slot: Database["public"]["Enums"]["item_slot"] | null
          id: string
          is_pinned: boolean
          item_id: string
          stat_override: Json | null
          unique_instance_id: string | null
        }
        ComputedFields: never
        Insert: {
          applied_gems?: NonNullable<Json>
          character_id: string
          crafted_level?: number | null
          created_at?: string
          current_durability?: number
          equipped_slot?: Database["public"]["Enums"]["item_slot"] | null
          id?: string
          is_pinned?: boolean
          item_id: string
          stat_override?: Json | null
          unique_instance_id?: string | null
        }
        Update: {
          applied_gems?: NonNullable<Json>
          character_id?: string
          crafted_level?: number | null
          created_at?: string
          current_durability?: number
          equipped_slot?: Database["public"]["Enums"]["item_slot"] | null
          id?: string
          is_pinned?: boolean
          item_id?: string
          stat_override?: Json | null
          unique_instance_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "character_inventory_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_inventory_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_inventory_unique_instance_fk"
            columns: ["unique_instance_id"]
            isOneToOne: true
            referencedRelation: "unique_item_instance"
            referencedColumns: ["id"]
          },
        ]
      }
      character_inventory_action_request: {
        Row: {
          action: string
          arguments: NonNullable<Json>
          character_id: string
          created_at: string
          inventory_id: string | null
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          arguments: NonNullable<Json>
          character_id: string
          created_at?: string
          inventory_id?: string | null
          request_id: string
          result?: Json | null
        }
        Update: {
          action?: string
          arguments?: NonNullable<Json>
          character_id?: string
          created_at?: string
          inventory_id?: string | null
          request_id?: string
          result?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "character_inventory_action_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_lifecycle_receipt: {
        Row: {
          actor_id: string
          character_id: string
          details_expires_at: string
          expected_version: number
          occurred_at: string
          operation: string
          owner_account_id: string
          purge_transaction: unknown
          reason: string | null
          reason_digest: string
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          character_id: string
          details_expires_at: string
          expected_version: number
          occurred_at: string
          operation: string
          owner_account_id: string
          purge_transaction?: unknown
          reason?: string | null
          reason_digest: string
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          actor_id?: string
          character_id?: string
          details_expires_at?: string
          expected_version?: number
          occurred_at?: string
          operation?: string
          owner_account_id?: string
          purge_transaction?: unknown
          reason?: string | null
          reason_digest?: string
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      character_materials: {
        Row: {
          character_id: string
          count: number
          material_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          count?: number
          material_key: string
          updated_at?: string
        }
        Update: {
          character_id?: string
          count?: number
          material_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_materials_character_id_c2_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_materials_material_key_fkey"
            columns: ["material_key"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["key"]
          },
        ]
      }
      character_npc_gifts: {
        Row: {
          character_id: string
          granted_at: string
          id: string
          item_id: string
          npc_id: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          granted_at?: string
          id?: string
          item_id: string
          npc_id: string
        }
        Update: {
          character_id?: string
          granted_at?: string
          id?: string
          item_id?: string
          npc_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_npc_gifts_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_npc_gifts_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_npc_gifts_npc_id_fkey"
            columns: ["npc_id"]
            isOneToOne: false
            referencedRelation: "npcs"
            referencedColumns: ["id"]
          },
        ]
      }
      character_resource_settlement_state: {
        Row: {
          settled_bucket: string
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          settled_bucket: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          settled_bucket?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      character_special_travel_request: {
        Row: {
          character_id: string
          cp_cost: number
          created_at: string
          destination_node_id: string
          kind: string
          origin_node_id: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          cp_cost: number
          created_at?: string
          destination_node_id: string
          kind: string
          origin_node_id: string
          request_id: string
        }
        Update: {
          character_id?: string
          cp_cost?: number
          created_at?: string
          destination_node_id?: string
          kind?: string
          origin_node_id?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_special_travel_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_special_travel_request_destination_node_id_fkey"
            columns: ["destination_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_special_travel_request_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      character_species_familiarity: {
        Row: {
          character_id: string
          experience: number
          first_at: string
          highest_level: number | null
          last_at: string
          last_creature_id: string | null
          last_creature_name: string | null
          learning_remainder: number
          lowest_level: number | null
          species_id: string
          victories: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          experience?: number
          first_at?: string
          highest_level?: number | null
          last_at?: string
          last_creature_id?: string | null
          last_creature_name?: string | null
          learning_remainder?: number
          lowest_level?: number | null
          species_id: string
          victories?: number
        }
        Update: {
          character_id?: string
          experience?: number
          first_at?: string
          highest_level?: number | null
          last_at?: string
          last_creature_id?: string | null
          last_creature_name?: string | null
          learning_remainder?: number
          lowest_level?: number | null
          species_id?: string
          victories?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_species_familiarity_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_species_familiarity_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "creature_species"
            referencedColumns: ["id"]
          },
        ]
      }
      character_stance: {
        Row: {
          ability_key: string
          activated_at: string
          character_id: string
          reserve_pct: number
          state: NonNullable<Json>
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          activated_at?: string
          character_id: string
          reserve_pct: number
          state?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Update: {
          ability_key?: string
          activated_at?: string
          character_id?: string
          reserve_pct?: number
          state?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_stance_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_stance_request: {
        Row: {
          ability_key: string
          action: string
          character_id: string
          committed_at: string | null
          created_at: string
          encounter_id: string | null
          intent_id: string | null
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          action: string
          character_id: string
          committed_at?: string | null
          created_at?: string
          encounter_id?: string | null
          intent_id?: string | null
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          ability_key?: string
          action?: string
          character_id?: string
          committed_at?: string | null
          created_at?: string
          encounter_id?: string | null
          intent_id?: string | null
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "character_stance_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_stance_request_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_stance_request_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "node_intent"
            referencedColumns: ["id"]
          },
        ]
      }
      character_visited_nodes: {
        Row: {
          character_id: string
          first_visited_at: string
          id: string
          node_id: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          first_visited_at?: string
          id?: string
          node_id: string
        }
        Update: {
          character_id?: string
          first_visited_at?: string
          id?: string
          node_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_visited_nodes_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_visited_nodes_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      character_waymark: {
        Row: {
          auth_session_id: string | null
          character_id: string
          last_activity_at: string
          node_id: string
          set_at: string
        }
        ComputedFields: never
        Insert: {
          auth_session_id?: string | null
          character_id: string
          last_activity_at?: string
          node_id: string
          set_at?: string
        }
        Update: {
          auth_session_id?: string | null
          character_id?: string
          last_activity_at?: string
          node_id?: string
          set_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_waymark_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_waymark_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      characters: {
        Row: {
          ac: number
          active_contract: Json | null
          bhp: number
          bhp_trained: NonNullable<Json>
          cha: number
          class: string
          combat_trace_enabled: boolean
          con: number
          contracts_completed: number
          cp: number
          created_at: string
          crown_item_created: boolean
          current_node_id: string | null
          deleted_at: string | null
          dex: number
          family_changed_after_creation: boolean
          family_id: string | null
          family_name: string | null
          gender: Database["public"]["Enums"]["character_gender"]
          gold: number
          hp: number
          id: string
          int: number
          is_classless: boolean
          king_slayer_at: string | null
          last_death_at: string | null
          last_death_log: Json | null
          last_online: string
          level: number
          lifecycle_version: number
          max_cp: number
          max_hp: number
          max_mp: number
          movement_locked_until: string | null
          mp: number
          name: string
          portrait_generated_at: string | null
          portrait_metadata: NonNullable<Json>
          portrait_url: string
          race: string
          reserved_buffs: NonNullable<Json>
          respec_points: number
          restore_until: string | null
          rp_total_earned: number
          soulforged_item_created: boolean
          soulring_inventory_id: string | null
          soulring_tier: number
          stance_state: NonNullable<Json>
          str: number
          unspent_stat_points: number
          updated_at: string
          user_id: string
          wimp_direction: string | null
          wimp_hp_threshold: number
          wis: number
          xp: number
        }
        ComputedFields: never
        Insert: {
          ac?: number
          active_contract?: Json | null
          bhp?: number
          bhp_trained?: NonNullable<Json>
          cha?: number
          class: string
          combat_trace_enabled?: boolean
          con?: number
          contracts_completed?: number
          cp?: number
          created_at?: string
          crown_item_created?: boolean
          current_node_id?: string | null
          deleted_at?: string | null
          dex?: number
          family_changed_after_creation?: boolean
          family_id?: string | null
          family_name?: string | null
          gender?: Database["public"]["Enums"]["character_gender"]
          gold?: number
          hp?: number
          id?: string
          int?: number
          is_classless?: boolean
          king_slayer_at?: string | null
          last_death_at?: string | null
          last_death_log?: Json | null
          last_online?: string
          level?: number
          lifecycle_version?: number
          max_cp?: number
          max_hp?: number
          max_mp?: number
          movement_locked_until?: string | null
          mp?: number
          name: string
          portrait_generated_at?: string | null
          portrait_metadata?: NonNullable<Json>
          portrait_url?: string
          race: string
          reserved_buffs?: NonNullable<Json>
          respec_points?: number
          restore_until?: string | null
          rp_total_earned?: number
          soulforged_item_created?: boolean
          soulring_inventory_id?: string | null
          soulring_tier?: number
          stance_state?: NonNullable<Json>
          str?: number
          unspent_stat_points?: number
          updated_at?: string
          user_id: string
          wimp_direction?: string | null
          wimp_hp_threshold?: number
          wis?: number
          xp?: number
        }
        Update: {
          ac?: number
          active_contract?: Json | null
          bhp?: number
          bhp_trained?: NonNullable<Json>
          cha?: number
          class?: string
          combat_trace_enabled?: boolean
          con?: number
          contracts_completed?: number
          cp?: number
          created_at?: string
          crown_item_created?: boolean
          current_node_id?: string | null
          deleted_at?: string | null
          dex?: number
          family_changed_after_creation?: boolean
          family_id?: string | null
          family_name?: string | null
          gender?: Database["public"]["Enums"]["character_gender"]
          gold?: number
          hp?: number
          id?: string
          int?: number
          is_classless?: boolean
          king_slayer_at?: string | null
          last_death_at?: string | null
          last_death_log?: Json | null
          last_online?: string
          level?: number
          lifecycle_version?: number
          max_cp?: number
          max_hp?: number
          max_mp?: number
          movement_locked_until?: string | null
          mp?: number
          name?: string
          portrait_generated_at?: string | null
          portrait_metadata?: NonNullable<Json>
          portrait_url?: string
          race?: string
          reserved_buffs?: NonNullable<Json>
          respec_points?: number
          restore_until?: string | null
          rp_total_earned?: number
          soulforged_item_created?: boolean
          soulring_inventory_id?: string | null
          soulring_tier?: number
          stance_state?: NonNullable<Json>
          str?: number
          unspent_stat_points?: number
          updated_at?: string
          user_id?: string
          wimp_direction?: string | null
          wimp_hp_threshold?: number
          wis?: number
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "characters_class_fkey"
            columns: ["class"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["class_key"]
          },
          {
            foreignKeyName: "characters_current_node_id_fkey"
            columns: ["current_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_race_fkey"
            columns: ["race"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["race_key"]
          },
        ]
      }
      class_ability_assignments: {
        Row: {
          ability_id: string
          class_ability_key: string
          class_key: string
          created_at: string
          id: string
          is_default: boolean
          overrides: NonNullable<Json>
          role_id: string
          status: string
          unlock_level: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ability_id: string
          class_ability_key: string
          class_key: string
          created_at?: string
          id?: string
          is_default?: boolean
          overrides?: NonNullable<Json>
          role_id: string
          status?: string
          unlock_level?: number
          updated_at?: string
        }
        Update: {
          ability_id?: string
          class_ability_key?: string
          class_key?: string
          created_at?: string
          id?: string
          is_default?: boolean
          overrides?: NonNullable<Json>
          role_id?: string
          status?: string
          unlock_level?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_ability_assignments_ability_id_fkey"
            columns: ["ability_id"]
            isOneToOne: false
            referencedRelation: "abilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_ability_assignments_class_key_fkey"
            columns: ["class_key"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["class_key"]
          },
          {
            foreignKeyName: "class_ability_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "class_ability_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_ability_roles: {
        Row: {
          class_key: string
          created_at: string
          description: string
          id: string
          name: string
          slot: number
          unlock_level: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_key: string
          created_at?: string
          description?: string
          id?: string
          name: string
          slot: number
          unlock_level?: number
          updated_at?: string
        }
        Update: {
          class_key?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          slot?: number
          unlock_level?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_ability_roles_class_key_fkey"
            columns: ["class_key"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["class_key"]
          },
        ]
      }
      classes: {
        Row: {
          admin_notes: string | null
          base_ac: number
          base_hp: number
          class_key: string
          color: string
          created_at: string
          crit_range: number
          description: string
          is_pre_class: boolean
          is_selectable: boolean
          label: string
          level_bonuses: NonNullable<Json>
          primary_attribute: string | null
          restrictions: NonNullable<Json>
          secondary_attribute: string | null
          sort_order: number
          status: string
          updated_at: string
          weapon_proficiencies: string[]
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          base_ac?: number
          base_hp?: number
          class_key: string
          color?: string
          created_at?: string
          crit_range?: number
          description?: string
          is_pre_class?: boolean
          is_selectable?: boolean
          label: string
          level_bonuses?: NonNullable<Json>
          primary_attribute?: string | null
          restrictions?: NonNullable<Json>
          secondary_attribute?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          weapon_proficiencies?: string[]
        }
        Update: {
          admin_notes?: string | null
          base_ac?: number
          base_hp?: number
          class_key?: string
          color?: string
          created_at?: string
          crit_range?: number
          description?: string
          is_pre_class?: boolean
          is_selectable?: boolean
          label?: string
          level_bonuses?: NonNullable<Json>
          primary_attribute?: string | null
          restrictions?: NonNullable<Json>
          secondary_attribute?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          weapon_proficiencies?: string[]
        }
        Relationships: []
      }
      combat_actions: {
        Row: {
          ability_key: string
          character_id: string
          client_seq: number
          consumed_tick: number | null
          created_at: string
          eligible_after_ms: number | null
          encounter_id: string
          id: string
          node_id: string
          reject_reason: string | null
          status: string
          submitted_at: string
          target_character_id: string | null
          target_creature_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          character_id: string
          client_seq?: number
          consumed_tick?: number | null
          created_at?: string
          eligible_after_ms?: number | null
          encounter_id: string
          id: string
          node_id: string
          reject_reason?: string | null
          status?: string
          submitted_at?: string
          target_character_id?: string | null
          target_creature_id?: string | null
          updated_at?: string
        }
        Update: {
          ability_key?: string
          character_id?: string
          client_seq?: number
          consumed_tick?: number | null
          created_at?: string
          eligible_after_ms?: number | null
          encounter_id?: string
          id?: string
          node_id?: string
          reject_reason?: string | null
          status?: string
          submitted_at?: string
          target_character_id?: string | null
          target_creature_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_actions_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_actions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_actions_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_actions_target_character_id_fkey"
            columns: ["target_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_actions_target_creature_id_fkey"
            columns: ["target_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_audit_log: {
        Row: {
          character_id: string
          character_name: string | null
          created_at: string
          event_type: string | null
          id: number
          message: string
          node_id: string | null
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          character_id: string
          character_name?: string | null
          created_at?: string
          event_type?: string | null
          id?: number
          message: string
          node_id?: string | null
          payload?: Json | null
        }
        Update: {
          character_id?: string
          character_name?: string | null
          created_at?: string
          event_type?: string | null
          id?: number
          message?: string
          node_id?: string | null
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "combat_audit_log_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_config: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      combat_sessions: {
        Row: {
          character_id: string | null
          created_at: string
          engaged_creature_ids: string[]
          id: string
          last_tick_at: number
          member_buffs: NonNullable<Json>
          node_id: string
          party_id: string | null
          recent_member_ids: NonNullable<Json>
          tick_rate_ms: number
        }
        ComputedFields: never
        Insert: {
          character_id?: string | null
          created_at?: string
          engaged_creature_ids?: string[]
          id?: string
          last_tick_at: number
          member_buffs?: NonNullable<Json>
          node_id: string
          party_id?: string | null
          recent_member_ids?: NonNullable<Json>
          tick_rate_ms?: number
        }
        Update: {
          character_id?: string | null
          created_at?: string
          engaged_creature_ids?: string[]
          id?: string
          last_tick_at?: number
          member_buffs?: NonNullable<Json>
          node_id?: string
          party_id?: string | null
          recent_member_ids?: NonNullable<Json>
          tick_rate_ms?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat_sessions_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_sessions_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_sessions_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: true
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_soak_access: {
        Row: {
          character_id: string
          created_at: string
          expires_at: string
          id: string
          node_id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          expires_at: string
          id?: string
          node_id: string
          note?: string | null
        }
        Update: {
          character_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          node_id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "combat_soak_access_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_soak_access_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_soak_scopes: {
        Row: {
          character_ids: string[]
          created_at: string
          creature_ids: string[]
          encounter_id: string | null
          expires_at: string
          granted_by: string | null
          id: string
          node_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_ids?: string[]
          created_at?: string
          creature_ids?: string[]
          encounter_id?: string | null
          expires_at: string
          granted_by?: string | null
          id?: string
          node_id: string
          updated_at?: string
        }
        Update: {
          character_ids?: string[]
          created_at?: string
          creature_ids?: string[]
          encounter_id?: string | null
          expires_at?: string
          granted_by?: string | null
          id?: string
          node_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      combat2_canary_node: {
        Row: {
          created_at: string
          enabled: boolean
          expires_at: string
          node_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          expires_at: string
          node_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          expires_at?: string
          node_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_canary_node_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: true
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_departure_request: {
        Row: {
          arrival_group_id: string | null
          character_id: string
          cost: number
          created_at: string
          destination_node_id: string
          direction: string
          encounter_id: string | null
          fighter_entry_seq: number | null
          fighter_id: string | null
          origin_node_id: string
          request_id: string
          resolved_at: string | null
          resolved_tick: number | null
          resource_kind: string
          status: string
        }
        ComputedFields: never
        Insert: {
          arrival_group_id?: string | null
          character_id: string
          cost: number
          created_at?: string
          destination_node_id: string
          direction: string
          encounter_id?: string | null
          fighter_entry_seq?: number | null
          fighter_id?: string | null
          origin_node_id: string
          request_id: string
          resolved_at?: string | null
          resolved_tick?: number | null
          resource_kind?: string
          status: string
        }
        Update: {
          arrival_group_id?: string | null
          character_id?: string
          cost?: number
          created_at?: string
          destination_node_id?: string
          direction?: string
          encounter_id?: string | null
          fighter_entry_seq?: number | null
          fighter_id?: string | null
          origin_node_id?: string
          request_id?: string
          resolved_at?: string | null
          resolved_tick?: number | null
          resource_kind?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_departure_request_arrival_group_id_fkey"
            columns: ["arrival_group_id"]
            isOneToOne: false
            referencedRelation: "node_arrival_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_departure_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_departure_request_destination_node_id_fkey"
            columns: ["destination_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_departure_request_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_departure_request_fighter_id_fkey"
            columns: ["fighter_id"]
            isOneToOne: false
            referencedRelation: "node_fighter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_departure_request_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_diagnostic_server_event: {
        Row: {
          elapsed_ms: number | null
          encounter_id: string | null
          event_type: string
          heartbeat_id: number | null
          id: number
          intent_id: string | null
          node_id: string | null
          occurred_at: string
          outcome: string | null
          request_id: string | null
          sequence: number
          session_id: string
          tick: number | null
        }
        ComputedFields: never
        Insert: {
          elapsed_ms?: number | null
          encounter_id?: string | null
          event_type: string
          heartbeat_id?: number | null
          id?: never
          intent_id?: string | null
          node_id?: string | null
          occurred_at?: string
          outcome?: string | null
          request_id?: string | null
          sequence: number
          session_id: string
          tick?: number | null
        }
        Update: {
          elapsed_ms?: number | null
          encounter_id?: string | null
          event_type?: string
          heartbeat_id?: number | null
          id?: never
          intent_id?: string | null
          node_id?: string | null
          occurred_at?: string
          outcome?: string | null
          request_id?: string | null
          sequence?: number
          session_id?: string
          tick?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "combat2_diagnostic_server_event_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "combat2_diagnostic_session"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_diagnostic_session: {
        Row: {
          actor_id: string
          character_id: string
          encounter_id: string | null
          expires_at: string
          id: string
          node_id: string | null
          started_at: string
          stopped_at: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          character_id: string
          encounter_id?: string | null
          expires_at: string
          id?: string
          node_id?: string | null
          started_at?: string
          stopped_at?: string | null
        }
        Update: {
          actor_id?: string
          character_id?: string
          encounter_id?: string | null
          expires_at?: string
          id?: string
          node_id?: string | null
          started_at?: string
          stopped_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "combat2_diagnostic_session_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_diagnostic_session_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_diagnostic_session_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_dispatch_schedule_state: {
        Row: {
          last_classification: string | null
          last_error_code: string | null
          last_http_status: number | null
          last_response_at: string | null
          last_success_at: string | null
          request_id: number | null
          requested_at: string | null
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          last_classification?: string | null
          last_error_code?: string | null
          last_http_status?: number | null
          last_response_at?: string | null
          last_success_at?: string | null
          request_id?: number | null
          requested_at?: string | null
          singleton?: boolean
        }
        Update: {
          last_classification?: string | null
          last_error_code?: string | null
          last_http_status?: number | null
          last_response_at?: string | null
          last_success_at?: string | null
          request_id?: number | null
          requested_at?: string | null
          singleton?: boolean
        }
        Relationships: []
      }
      combat2_party_departure_member: {
        Row: {
          arrival_group_id: string | null
          character_id: string
          cost: number
          departure_request_id: string
          display_name: string
          encounter_id: string | null
          fighter_entry_seq: number | null
          fighter_id: string | null
          movement_order: number
          request_id: string
          resolved_at: string | null
          resolved_tick: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          arrival_group_id?: string | null
          character_id: string
          cost: number
          departure_request_id: string
          display_name: string
          encounter_id?: string | null
          fighter_entry_seq?: number | null
          fighter_id?: string | null
          movement_order: number
          request_id: string
          resolved_at?: string | null
          resolved_tick?: number | null
          status: string
        }
        Update: {
          arrival_group_id?: string | null
          character_id?: string
          cost?: number
          departure_request_id?: string
          display_name?: string
          encounter_id?: string | null
          fighter_entry_seq?: number | null
          fighter_id?: string | null
          movement_order?: number
          request_id?: string
          resolved_at?: string | null
          resolved_tick?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_party_departure_member_arrival_group_id_fkey"
            columns: ["arrival_group_id"]
            isOneToOne: false
            referencedRelation: "node_arrival_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_member_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_member_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_member_fighter_id_fkey"
            columns: ["fighter_id"]
            isOneToOne: false
            referencedRelation: "node_fighter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_member_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "combat2_party_departure_request"
            referencedColumns: ["request_id"]
          },
        ]
      }
      combat2_party_departure_request: {
        Row: {
          caller_id: string
          created_at: string
          destination_node_id: string
          direction: string
          leader_character_id: string
          origin_node_id: string
          party_id: string
          request_id: string
          resolved_at: string | null
          result: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          caller_id: string
          created_at?: string
          destination_node_id: string
          direction: string
          leader_character_id: string
          origin_node_id: string
          party_id: string
          request_id: string
          resolved_at?: string | null
          result?: Json | null
          status: string
        }
        Update: {
          caller_id?: string
          created_at?: string
          destination_node_id?: string
          direction?: string
          leader_character_id?: string
          origin_node_id?: string
          party_id?: string
          request_id?: string
          resolved_at?: string | null
          result?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_party_departure_request_destination_node_id_fkey"
            columns: ["destination_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_request_leader_character_id_fkey"
            columns: ["leader_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_request_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_party_departure_request_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_player_presence: {
        Row: {
          character_id: string
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          seen_at?: string
          user_id: string
        }
        Update: {
          character_id?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_player_presence_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_prediction_snapshots: {
        Row: {
          encounter_id: string
          snapshot: NonNullable<Json>
          tick: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          encounter_id: string
          snapshot: NonNullable<Json>
          tick: number
          updated_at?: string
        }
        Update: {
          encounter_id?: string
          snapshot?: NonNullable<Json>
          tick?: number
          updated_at?: string
        }
        Relationships: []
      }
      combat2_respawn_config: {
        Row: {
          default_node_id: string
          delay_ms: number
          gold_loss_rate: number
          restored_hp: number
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_node_id: string
          delay_ms: number
          gold_loss_rate: number
          restored_hp: number
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          default_node_id?: string
          delay_ms?: number
          gold_loss_rate?: number
          restored_hp?: number
          singleton?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_respawn_config_default_node_id_fkey"
            columns: ["default_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_respawn_request: {
        Row: {
          character_id: string
          created_at: string
          death_at: string
          destination_node_id: string
          gold_lost: number
          origin_node_id: string
          request_id: string
          restored_hp: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          death_at: string
          destination_node_id: string
          gold_lost: number
          origin_node_id: string
          request_id: string
          restored_hp: number
        }
        Update: {
          character_id?: string
          created_at?: string
          death_at?: string
          destination_node_id?: string
          gold_lost?: number
          origin_node_id?: string
          request_id?: string
          restored_hp?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat2_respawn_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_respawn_request_destination_node_id_fkey"
            columns: ["destination_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_respawn_request_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_arena: {
        Row: {
          active: boolean
          arena_key: string
          created_at: string
          description: string | null
          id: string
          label: string
          region_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arena_key: string
          created_at?: string
          description?: string | null
          id?: string
          label: string
          region_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          arena_key?: string
          created_at?: string
          description?: string | null
          id?: string
          label?: string
          region_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: true
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_arena_access: {
        Row: {
          active: boolean
          arena_id: string
          character_id: string
          granted_at: string
          granted_by: string | null
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arena_id: string
          character_id: string
          granted_at?: string
          granted_by?: string | null
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          arena_id?: string
          character_id?: string
          granted_at?: string
          granted_by?: string | null
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_access_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_arena_access_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_arena_creature: {
        Row: {
          arena_id: string
          baseline_hp: number
          created_at: string
          creature_id: string
          node_id: string
        }
        ComputedFields: never
        Insert: {
          arena_id: string
          baseline_hp: number
          created_at?: string
          creature_id: string
          node_id: string
        }
        Update: {
          arena_id?: string
          baseline_hp?: number
          created_at?: string
          creature_id?: string
          node_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_creature_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_arena_creature_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: true
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_arena_creature_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena_node"
            referencedColumns: ["node_id"]
          },
        ]
      }
      combat2_test_arena_node: {
        Row: {
          active: boolean
          arena_id: string
          created_at: string
          node_id: string
          purpose: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arena_id: string
          created_at?: string
          node_id: string
          purpose: string
        }
        Update: {
          active?: boolean
          arena_id?: string
          created_at?: string
          node_id?: string
          purpose?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_node_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_arena_node_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: true
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_arena_request: {
        Row: {
          arena_id: string
          caller_id: string | null
          confirm_destroy_diagnostics: boolean
          created_at: string
          operation: string
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          arena_id: string
          caller_id?: string | null
          confirm_destroy_diagnostics?: boolean
          created_at?: string
          operation: string
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          arena_id?: string
          caller_id?: string | null
          confirm_destroy_diagnostics?: boolean
          created_at?: string
          operation?: string
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_request_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_arena_stance_snapshot: {
        Row: {
          ability_key: string
          activated_at: string
          arena_id: string
          character_id: string
          reserve_pct: number
          state: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          activated_at: string
          arena_id: string
          character_id: string
          reserve_pct: number
          state: NonNullable<Json>
          version: number
        }
        Update: {
          ability_key?: string
          activated_at?: string
          arena_id?: string
          character_id?: string
          reserve_pct?: number
          state?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_stance_snapshot_arena_id_character_id_fkey"
            columns: ["arena_id", "character_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena_stance_snapshot_header"
            referencedColumns: ["arena_id", "character_id"]
          },
        ]
      }
      combat2_test_arena_stance_snapshot_header: {
        Row: {
          arena_id: string
          captured_at: string
          character_id: string
        }
        ComputedFields: never
        Insert: {
          arena_id: string
          captured_at?: string
          character_id: string
        }
        Update: {
          arena_id?: string
          captured_at?: string
          character_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_arena_stance_snapshot_header_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_arena_stance_snapshot_header_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_presence: {
        Row: {
          arena_id: string
          character_id: string
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          arena_id: string
          character_id: string
          seen_at?: string
          user_id: string
        }
        Update: {
          arena_id?: string
          character_id?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_presence_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_test_presence_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_run: {
        Row: {
          arena_id: string
          completed_at: string | null
          final_seq: number | null
          final_summary: Json | null
          id: string
          initiated_by: string | null
          start_request_id: string
          started_at: string
          status: string
          stop_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          arena_id: string
          completed_at?: string | null
          final_seq?: number | null
          final_summary?: Json | null
          id?: string
          initiated_by?: string | null
          start_request_id: string
          started_at?: string
          status: string
          stop_request_id?: string | null
        }
        Update: {
          arena_id?: string
          completed_at?: string | null
          final_seq?: number | null
          final_summary?: Json | null
          id?: string
          initiated_by?: string | null
          start_request_id?: string
          started_at?: string
          status?: string
          stop_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_run_arena_id_fkey"
            columns: ["arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_run_batch: {
        Row: {
          batch_id: string
          committed_at: string
          encounter_id: string
          run_id: string
          seq: number
          tick: number
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          committed_at: string
          encounter_id: string
          run_id: string
          seq: number
          tick: number
        }
        Update: {
          batch_id?: string
          committed_at?: string
          encounter_id?: string
          run_id?: string
          seq?: number
          tick?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_run_batch_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_run"
            referencedColumns: ["id"]
          },
        ]
      }
      combat2_test_run_event: {
        Row: {
          batch_id: string
          event: NonNullable<Json>
          event_seq: number
          run_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          event: NonNullable<Json>
          event_seq: number
          run_id: string
        }
        Update: {
          batch_id?: string
          event?: NonNullable<Json>
          event_seq?: number
          run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat2_test_run_event_run_id_batch_id_fkey"
            columns: ["run_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_run_batch"
            referencedColumns: ["run_id", "batch_id"]
          },
        ]
      }
      combat2_tick_notification: {
        Row: {
          batch_id: string
          created_at: string
          encounter_id: string
          tick: number
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          encounter_id: string
          tick: number
        }
        Update: {
          batch_id?: string
          created_at?: string
          encounter_id?: string
          tick?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat2_tick_notification_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: true
            referencedRelation: "node_tick_batch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat2_tick_notification_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
        ]
      }
      creature_familiarity_config: {
        Row: {
          breadth_species: number[]
          breadth_species_rank: number[]
          created_at: string
          family_share: number
          family_thresholds: number[]
          key: string
          learning_curve_denominator: number
          level_multipliers: NonNullable<Json>
          rarity_species_xp: NonNullable<Json>
          species_thresholds: number[]
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          breadth_species: number[]
          breadth_species_rank: number[]
          created_at?: string
          family_share: number
          family_thresholds: number[]
          key: string
          learning_curve_denominator?: number
          level_multipliers: NonNullable<Json>
          rarity_species_xp: NonNullable<Json>
          species_thresholds: number[]
          updated_at?: string
          version: number
        }
        Update: {
          breadth_species?: number[]
          breadth_species_rank?: number[]
          created_at?: string
          family_share?: number
          family_thresholds?: number[]
          key?: string
          learning_curve_denominator?: number
          level_multipliers?: NonNullable<Json>
          rarity_species_xp?: NonNullable<Json>
          species_thresholds?: number[]
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      creature_families: {
        Row: {
          created_at: string
          display_name: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
          key: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      creature_identity_v3_backup: {
        Row: {
          applied_name: string
          backed_up_at: string
          creature_id: string
          family_key: string | null
          previous_name: string
          species_key: string | null
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          applied_name: string
          backed_up_at?: string
          creature_id: string
          family_key?: string | null
          previous_name: string
          species_key?: string | null
          variant?: string | null
        }
        Update: {
          applied_name?: string
          backed_up_at?: string
          creature_id?: string
          family_key?: string | null
          previous_name?: string
          species_key?: string | null
          variant?: string | null
        }
        Relationships: []
      }
      creature_species: {
        Row: {
          created_at: string
          display_name: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
          key: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      creatures: {
        Row: {
          ac: number
          base_aggressive: boolean
          boss_cast: Json | null
          boss_crit_flavors: NonNullable<Json>
          boss_death_cry: string
          created_at: string
          description: string
          died_at: string | null
          drop_chance: number
          family_id: string | null
          gold_chance: number
          gold_enabled: boolean
          gold_max: number
          gold_min: number
          hp: number
          id: string
          is_aggressive: boolean
          is_alive: boolean
          is_humanoid: boolean
          item_source: string
          last_damaged_at: string | null
          level: number
          loot_mode: string
          loot_table: NonNullable<Json>
          loot_table_id: string | null
          max_hp: number
          name: string
          node_id: string | null
          provoked_spawn_seq: number | null
          rarity: Database["public"]["Enums"]["creature_rarity"]
          regen_accounted_at: string | null
          regen_credit: number
          regen_eligible_since: string | null
          regen_generation: number | null
          regen_percent_4s: number
          respawn_seconds: number
          rewards_awarded_at: string | null
          salvage_enabled: boolean
          spawn_seq: number
          species_id: string | null
          stats: NonNullable<Json>
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          ac?: number
          base_aggressive?: boolean
          boss_cast?: Json | null
          boss_crit_flavors?: NonNullable<Json>
          boss_death_cry?: string
          created_at?: string
          description?: string
          died_at?: string | null
          drop_chance?: number
          family_id?: string | null
          gold_chance?: number
          gold_enabled?: boolean
          gold_max?: number
          gold_min?: number
          hp?: number
          id?: string
          is_aggressive?: boolean
          is_alive?: boolean
          is_humanoid?: boolean
          item_source?: string
          last_damaged_at?: string | null
          level?: number
          loot_mode?: string
          loot_table?: NonNullable<Json>
          loot_table_id?: string | null
          max_hp?: number
          name: string
          node_id?: string | null
          provoked_spawn_seq?: number | null
          rarity?: Database["public"]["Enums"]["creature_rarity"]
          regen_accounted_at?: string | null
          regen_credit?: number
          regen_eligible_since?: string | null
          regen_generation?: number | null
          regen_percent_4s?: number
          respawn_seconds?: number
          rewards_awarded_at?: string | null
          salvage_enabled?: boolean
          spawn_seq?: number
          species_id?: string | null
          stats?: NonNullable<Json>
          variant?: string | null
        }
        Update: {
          ac?: number
          base_aggressive?: boolean
          boss_cast?: Json | null
          boss_crit_flavors?: NonNullable<Json>
          boss_death_cry?: string
          created_at?: string
          description?: string
          died_at?: string | null
          drop_chance?: number
          family_id?: string | null
          gold_chance?: number
          gold_enabled?: boolean
          gold_max?: number
          gold_min?: number
          hp?: number
          id?: string
          is_aggressive?: boolean
          is_alive?: boolean
          is_humanoid?: boolean
          item_source?: string
          last_damaged_at?: string | null
          level?: number
          loot_mode?: string
          loot_table?: NonNullable<Json>
          loot_table_id?: string | null
          max_hp?: number
          name?: string
          node_id?: string | null
          provoked_spawn_seq?: number | null
          rarity?: Database["public"]["Enums"]["creature_rarity"]
          regen_accounted_at?: string | null
          regen_credit?: number
          regen_eligible_since?: string | null
          regen_generation?: number | null
          regen_percent_4s?: number
          respawn_seconds?: number
          rewards_awarded_at?: string | null
          salvage_enabled?: boolean
          spawn_seq?: number
          species_id?: string | null
          stats?: NonNullable<Json>
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creatures_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "creature_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creatures_loot_table_id_fkey"
            columns: ["loot_table_id"]
            isOneToOne: false
            referencedRelation: "loot_tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creatures_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creatures_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "creature_species"
            referencedColumns: ["id"]
          },
        ]
      }
      effects_catchup_dispatch: {
        Row: {
          attempt: number
          backoff_until: number
          completed_at: string | null
          dispatch_id: string
          due_at_ms: number
          encounter_id: string
          failures: number
          last_class: string | null
          last_error: string | null
          last_outcome: string | null
          last_status: number | null
          last_transport_error: string | null
          lease_until: number
          node_id: string
          request_generation: number | null
          request_id: number | null
          requested_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt?: number
          backoff_until?: number
          completed_at?: string | null
          dispatch_id: string
          due_at_ms: number
          encounter_id: string
          failures?: number
          last_class?: string | null
          last_error?: string | null
          last_outcome?: string | null
          last_status?: number | null
          last_transport_error?: string | null
          lease_until?: number
          node_id: string
          request_generation?: number | null
          request_id?: number | null
          requested_at?: string | null
          updated_at?: string
        }
        Update: {
          attempt?: number
          backoff_until?: number
          completed_at?: string | null
          dispatch_id?: string
          due_at_ms?: number
          encounter_id?: string
          failures?: number
          last_class?: string | null
          last_error?: string | null
          last_outcome?: string | null
          last_status?: number | null
          last_transport_error?: string | null
          lease_until?: number
          node_id?: string
          request_generation?: number | null
          request_id?: number | null
          requested_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      effects_catchup_log: {
        Row: {
          class: string | null
          created_at: string
          deaths: number | null
          dispatch_id: string | null
          due_age_ms: number | null
          duration_ms: number | null
          effects: number | null
          encounter_id: string | null
          id: number
          node_id: string | null
          outcome: string | null
          phase: string
          reason: string | null
          request_id: number | null
          scopes_claimed: number | null
          scopes_discovered: number | null
          status: number | null
          ticks: number | null
        }
        ComputedFields: never
        Insert: {
          class?: string | null
          created_at?: string
          deaths?: number | null
          dispatch_id?: string | null
          due_age_ms?: number | null
          duration_ms?: number | null
          effects?: number | null
          encounter_id?: string | null
          id?: number
          node_id?: string | null
          outcome?: string | null
          phase: string
          reason?: string | null
          request_id?: number | null
          scopes_claimed?: number | null
          scopes_discovered?: number | null
          status?: number | null
          ticks?: number | null
        }
        Update: {
          class?: string | null
          created_at?: string
          deaths?: number | null
          dispatch_id?: string | null
          due_age_ms?: number | null
          duration_ms?: number | null
          effects?: number | null
          encounter_id?: string | null
          id?: number
          node_id?: string | null
          outcome?: string | null
          phase?: string
          reason?: string | null
          request_id?: number | null
          scopes_claimed?: number | null
          scopes_discovered?: number | null
          status?: number | null
          ticks?: number | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      encounter_access_grants: {
        Row: {
          character_id: string
          encounter_id: string
          expires_at: string
          granted_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          encounter_id: string
          expires_at?: string
          granted_at?: string
        }
        Update: {
          character_id?: string
          encounter_id?: string
          expires_at?: string
          granted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "encounter_access_grants_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_access_grants_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_cast_events: {
        Row: {
          ability_key: string | null
          cast_key: string
          creature_id: string | null
          encounter_id: string
          expires_at: string | null
          id: string
          node_id: string | null
          payload: NonNullable<Json>
          resolved_at: string | null
          started_at: string | null
        }
        ComputedFields: never
        Insert: {
          ability_key?: string | null
          cast_key: string
          creature_id?: string | null
          encounter_id: string
          expires_at?: string | null
          id?: string
          node_id?: string | null
          payload?: NonNullable<Json>
          resolved_at?: string | null
          started_at?: string | null
        }
        Update: {
          ability_key?: string | null
          cast_key?: string
          creature_id?: string | null
          encounter_id?: string
          expires_at?: string | null
          id?: string
          node_id?: string | null
          payload?: NonNullable<Json>
          resolved_at?: string | null
          started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "encounter_cast_events_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_cast_events_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_cast_events_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_creatures: {
        Row: {
          attached_at: string
          creature_id: string
          encounter_id: string
        }
        ComputedFields: never
        Insert: {
          attached_at?: string
          creature_id: string
          encounter_id: string
        }
        Update: {
          attached_at?: string
          creature_id?: string
          encounter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "encounter_creatures_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: true
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_creatures_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_death_loot: {
        Row: {
          created_at: string
          creature_id: string
          death_id: string
          drop_chance: number
          encounter_id: string
          item_id: string | null
          loot_table_id: string | null
          mode: string
          resolved: boolean
          spawn_seq: number
          tick_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creature_id: string
          death_id: string
          drop_chance: number
          encounter_id: string
          item_id?: string | null
          loot_table_id?: string | null
          mode: string
          resolved?: boolean
          spawn_seq: number
          tick_number: number
        }
        Update: {
          created_at?: string
          creature_id?: string
          death_id?: string
          drop_chance?: number
          encounter_id?: string
          item_id?: string | null
          loot_table_id?: string | null
          mode?: string
          resolved?: boolean
          spawn_seq?: number
          tick_number?: number
        }
        Relationships: []
      }
      encounter_engagements: {
        Row: {
          character_id: string
          creature_id: string
          encounter_id: string
          joined_at: string
          last_action_at: string
          party_id_at_join: string | null
        }
        ComputedFields: never
        Insert: {
          character_id: string
          creature_id: string
          encounter_id: string
          joined_at?: string
          last_action_at?: string
          party_id_at_join?: string | null
        }
        Update: {
          character_id?: string
          creature_id?: string
          encounter_id?: string
          joined_at?: string
          last_action_at?: string
          party_id_at_join?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "encounter_engagements_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_engagements_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_engagements_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_kill_awards: {
        Row: {
          award_kind: string
          character_id: string
          created_at: string
          creature_id: string
          death_id: string
          encounter_id: string
          spawn_seq: number
          tick_number: number
        }
        ComputedFields: never
        Insert: {
          award_kind: string
          character_id: string
          created_at?: string
          creature_id: string
          death_id: string
          encounter_id: string
          spawn_seq: number
          tick_number: number
        }
        Update: {
          award_kind?: string
          character_id?: string
          created_at?: string
          creature_id?: string
          death_id?: string
          encounter_id?: string
          spawn_seq?: number
          tick_number?: number
        }
        Relationships: []
      }
      encounter_participants: {
        Row: {
          character_id: string
          encounter_id: string
          generation: number
          joined_at: string
          last_action_at: string
          node_id: string | null
        }
        ComputedFields: never
        Insert: {
          character_id: string
          encounter_id: string
          generation?: number
          joined_at?: string
          last_action_at?: string
          node_id?: string | null
        }
        Update: {
          character_id?: string
          encounter_id?: string
          generation?: number
          joined_at?: string
          last_action_at?: string
          node_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "encounter_participants_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_participants_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounter_participants_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_tick_batches: {
        Row: {
          batch_id: string
          created_at: string
          encounter_id: string
          payload: NonNullable<Json>
          tick_number: number
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          encounter_id: string
          payload?: NonNullable<Json>
          tick_number: number
        }
        Update: {
          batch_id?: string
          created_at?: string
          encounter_id?: string
          payload?: NonNullable<Json>
          tick_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "encounter_tick_batches_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
        ]
      }
      encounters: {
        Row: {
          attempt: number
          claim_token: string | null
          created_at: string
          encounter_key: string
          ended_at: string | null
          id: string
          last_activity_at: string
          lease_until: number | null
          next_tick_due_at: number
          node_id: string
          reserved_boundary_at: number | null
          resolver_id: string | null
          resolving_tick: number | null
          started_at: string
          state: NonNullable<Json>
          status: string
          stored_power: number
          stored_power_cap: number | null
          stored_power_source_id: string | null
          tick_at: number
          tick_mode: string | null
          tick_number: number
          tick_owner: string
          tick_state: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          attempt?: number
          claim_token?: string | null
          created_at?: string
          encounter_key?: string
          ended_at?: string | null
          id?: string
          last_activity_at?: string
          lease_until?: number | null
          next_tick_due_at?: number
          node_id: string
          reserved_boundary_at?: number | null
          resolver_id?: string | null
          resolving_tick?: number | null
          started_at?: string
          state?: NonNullable<Json>
          status?: string
          stored_power?: number
          stored_power_cap?: number | null
          stored_power_source_id?: string | null
          tick_at?: number
          tick_mode?: string | null
          tick_number?: number
          tick_owner?: string
          tick_state?: string
          updated_at?: string
          version?: number
        }
        Update: {
          attempt?: number
          claim_token?: string | null
          created_at?: string
          encounter_key?: string
          ended_at?: string | null
          id?: string
          last_activity_at?: string
          lease_until?: number | null
          next_tick_due_at?: number
          node_id?: string
          reserved_boundary_at?: number | null
          resolver_id?: string | null
          resolving_tick?: number | null
          started_at?: string
          state?: NonNullable<Json>
          status?: string
          stored_power?: number
          stored_power_cap?: number | null
          stored_power_source_id?: string | null
          tick_at?: number
          tick_mode?: string | null
          tick_number?: number
          tick_owner?: string
          tick_state?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "encounters_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      eng_attr_002_ability_backup: {
        Row: {
          amount_calc: Json | null
          backed_up_at: string
          duration_calc: Json | null
          effect_config: Json | null
          mechanic_calcs: Json | null
          row_key: string
          source_table: string
          stacks: Json | null
        }
        ComputedFields: never
        Insert: {
          amount_calc?: Json | null
          backed_up_at?: string
          duration_calc?: Json | null
          effect_config?: Json | null
          mechanic_calcs?: Json | null
          row_key: string
          source_table: string
          stacks?: Json | null
        }
        Update: {
          amount_calc?: Json | null
          backed_up_at?: string
          duration_calc?: Json | null
          effect_config?: Json | null
          mechanic_calcs?: Json | null
          row_key?: string
          source_table?: string
          stacks?: Json | null
        }
        Relationships: []
      }
      eng_attr_003_cutover_backup: {
        Row: {
          backed_up_at: string
          payload: NonNullable<Json>
          row_key: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          payload: NonNullable<Json>
          row_key: string
          source_table: string
        }
        Update: {
          backed_up_at?: string
          payload?: NonNullable<Json>
          row_key?: string
          source_table?: string
        }
        Relationships: []
      }
      eng_attr_003_respec_cohort: {
        Row: {
          actor_id: string | null
          captured_at: string
          character_id: string
          completed_at: string | null
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          captured_at?: string
          character_id: string
          completed_at?: string | null
          request_id: string
          result?: Json | null
        }
        Update: {
          actor_id?: string | null
          captured_at?: string
          character_id?: string
          completed_at?: string | null
          request_id?: string
          result?: Json | null
        }
        Relationships: []
      }
      families: {
        Row: {
          created_at: string
          display_name: string
          founder_user_id: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          founder_user_id: string
          id?: string
          key: string
        }
        Update: {
          created_at?: string
          display_name?: string
          founder_user_id?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      family_members: {
        Row: {
          family_id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          joined_at?: string
          user_id: string
        }
        Update: {
          family_id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_members_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_requests: {
        Row: {
          created_at: string
          family_id: string
          id: string
          requester_user_id: string
          resolved_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id: string
          id?: string
          requester_user_id: string
          resolved_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          family_id?: string
          id?: string
          requester_user_id?: string
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_requests_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      gameplay_test_destination: {
        Row: {
          account_id: string
          character_id: string
          node_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          character_id: string
          node_id: string
        }
        Update: {
          account_id?: string
          character_id?: string
          node_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gameplay_test_destination_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gameplay_test_destination_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      gameplay_test_teleport_receipt: {
        Row: {
          account_id: string
          character_id: string
          created_at: string
          destination_node_id: string
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          account_id: string
          character_id: string
          created_at?: string
          destination_node_id: string
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          account_id?: string
          character_id?: string
          created_at?: string
          destination_node_id?: string
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "gameplay_test_teleport_receipt_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_categories: {
        Row: {
          created_at: string
          id: string
          is_published: boolean
          key: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_published?: boolean
          key: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_published?: boolean
          key?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      guide_entries: {
        Row: {
          body: string
          category_id: string
          created_at: string
          id: string
          is_published: boolean
          slug: string
          sort_order: number
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category_id: string
          created_at?: string
          id?: string
          is_published?: boolean
          slug: string
          sort_order?: number
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          category_id?: string
          created_at?: string
          id?: string
          is_published?: boolean
          slug?: string
          sort_order?: number
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_entries_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "guide_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      harness_run_registry: {
        Row: {
          created_at: string
          entity_id: string | null
          entity_text: string | null
          id: number
          kind: string
          run_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          entity_text?: string | null
          id?: number
          kind: string
          run_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          entity_text?: string | null
          id?: number
          kind?: string
          run_id?: string
        }
        Relationships: []
      }
      hidden_connection_opening: {
        Row: {
          destination_node_id: string
          direction: string
          opened_at: string
          opened_until: string
          origin_node_id: string
        }
        ComputedFields: never
        Insert: {
          destination_node_id: string
          direction: string
          opened_at?: string
          opened_until: string
          origin_node_id: string
        }
        Update: {
          destination_node_id?: string
          direction?: string
          opened_at?: string
          opened_until?: string
          origin_node_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hidden_connection_opening_destination_node_id_fkey"
            columns: ["destination_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hidden_connection_opening_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      hidden_path_search_request: {
        Row: {
          character_id: string
          created_at: string
          origin_node_id: string
          request_id: string
          result: Json | null
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          origin_node_id: string
          request_id: string
          result?: Json | null
        }
        Update: {
          character_id?: string
          created_at?: string
          origin_node_id?: string
          request_id?: string
          result?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "hidden_path_search_request_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hidden_path_search_request_origin_node_id_fkey"
            columns: ["origin_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      issue_reports: {
        Row: {
          character_id: string | null
          character_name: string
          created_at: string
          id: string
          message: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          character_id?: string | null
          character_name?: string
          created_at?: string
          id?: string
          message: string
          status?: string
          user_id: string
        }
        Update: {
          character_id?: string | null
          character_name?: string
          created_at?: string
          id?: string
          message?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "issue_reports_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      items: {
        Row: {
          appearance_key: string | null
          created_at: string
          description: string
          drop_weight: number
          hands: number | null
          id: string
          illustration_metadata: NonNullable<Json>
          illustration_url: string
          is_soulbound: boolean
          item_type: string
          level: number
          map_flavor: string | null
          map_region_id: string | null
          map_target_node_id: string | null
          max_durability: number
          name: string
          origin_id: string | null
          origin_type: string | null
          procs: NonNullable<Json>
          rarity: Database["public"]["Enums"]["item_rarity"]
          slot: Database["public"]["Enums"]["item_slot"] | null
          stats: NonNullable<Json>
          tier: number | null
          value: number
          weapon_die: string | null
          weapon_tag: string | null
          world_drop: boolean
        }
        ComputedFields: never
        Insert: {
          appearance_key?: string | null
          created_at?: string
          description?: string
          drop_weight?: number
          hands?: number | null
          id?: string
          illustration_metadata?: NonNullable<Json>
          illustration_url?: string
          is_soulbound?: boolean
          item_type?: string
          level?: number
          map_flavor?: string | null
          map_region_id?: string | null
          map_target_node_id?: string | null
          max_durability?: number
          name: string
          origin_id?: string | null
          origin_type?: string | null
          procs?: NonNullable<Json>
          rarity?: Database["public"]["Enums"]["item_rarity"]
          slot?: Database["public"]["Enums"]["item_slot"] | null
          stats?: NonNullable<Json>
          tier?: number | null
          value?: number
          weapon_die?: string | null
          weapon_tag?: string | null
          world_drop?: boolean
        }
        Update: {
          appearance_key?: string | null
          created_at?: string
          description?: string
          drop_weight?: number
          hands?: number | null
          id?: string
          illustration_metadata?: NonNullable<Json>
          illustration_url?: string
          is_soulbound?: boolean
          item_type?: string
          level?: number
          map_flavor?: string | null
          map_region_id?: string | null
          map_target_node_id?: string | null
          max_durability?: number
          name?: string
          origin_id?: string | null
          origin_type?: string | null
          procs?: NonNullable<Json>
          rarity?: Database["public"]["Enums"]["item_rarity"]
          slot?: Database["public"]["Enums"]["item_slot"] | null
          stats?: NonNullable<Json>
          tier?: number | null
          value?: number
          weapon_die?: string | null
          weapon_tag?: string | null
          world_drop?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "items_appearance_key_fkey"
            columns: ["appearance_key"]
            isOneToOne: false
            referencedRelation: "appearance_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_map_region_id_fkey"
            columns: ["map_region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_map_target_node_id_fkey"
            columns: ["map_target_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      loot_pool_config: {
        Row: {
          common_pct: number
          consumable_drop_chance: number
          consumable_level_max_offset: number
          consumable_level_min_offset: number
          drop_chance_boss: number
          drop_chance_rare: number
          drop_chance_regular: number
          equip_level_max_offset: number
          equip_level_min_offset: number
          id: number
          uncommon_pct: number
        }
        ComputedFields: never
        Insert: {
          common_pct?: number
          consumable_drop_chance?: number
          consumable_level_max_offset?: number
          consumable_level_min_offset?: number
          drop_chance_boss?: number
          drop_chance_rare?: number
          drop_chance_regular?: number
          equip_level_max_offset?: number
          equip_level_min_offset?: number
          id?: number
          uncommon_pct?: number
        }
        Update: {
          common_pct?: number
          consumable_drop_chance?: number
          consumable_level_max_offset?: number
          consumable_level_min_offset?: number
          drop_chance_boss?: number
          drop_chance_rare?: number
          drop_chance_regular?: number
          equip_level_max_offset?: number
          equip_level_min_offset?: number
          id?: number
          uncommon_pct?: number
        }
        Relationships: []
      }
      loot_table_entries: {
        Row: {
          created_at: string
          id: string
          item_id: string
          loot_table_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          loot_table_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          loot_table_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "loot_table_entries_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loot_table_entries_loot_table_id_fkey"
            columns: ["loot_table_id"]
            isOneToOne: false
            referencedRelation: "loot_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      loot_tables: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      marketplace_listings: {
        Row: {
          buyer_character_id: string | null
          created_at: string
          current_durability: number
          expires_at: string
          id: string
          inventory_item_id: string | null
          item_id: string
          item_snapshot: NonNullable<Json>
          payout_amount: number | null
          payout_collected_at: string | null
          price: number
          seller_character_id: string
          sold_at: string | null
          status: string
          tax_amount: number
          tax_rate: number
          unique_instance_id: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_character_id?: string | null
          created_at?: string
          current_durability?: number
          expires_at?: string
          id?: string
          inventory_item_id?: string | null
          item_id: string
          item_snapshot?: NonNullable<Json>
          payout_amount?: number | null
          payout_collected_at?: string | null
          price: number
          seller_character_id: string
          sold_at?: string | null
          status?: string
          tax_amount?: number
          tax_rate?: number
          unique_instance_id?: string | null
        }
        Update: {
          buyer_character_id?: string | null
          created_at?: string
          current_durability?: number
          expires_at?: string
          id?: string
          inventory_item_id?: string | null
          item_id?: string
          item_snapshot?: NonNullable<Json>
          payout_amount?: number | null
          payout_collected_at?: string | null
          price?: number
          seller_character_id?: string
          sold_at?: string | null
          status?: string
          tax_amount?: number
          tax_rate?: number
          unique_instance_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_unique_instance_fk"
            columns: ["unique_instance_id"]
            isOneToOne: true
            referencedRelation: "unique_item_instance"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          category: string
          created_at: string
          description: string
          key: string
          name: string
          rarity: string
          sort_order: number
          stack_max: number | null
          tradeable: boolean
          value: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          key: string
          name: string
          rarity?: string
          sort_order?: number
          stack_max?: number | null
          tradeable?: boolean
          value?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          key?: string
          name?: string
          rarity?: string
          sort_order?: number
          stack_max?: number | null
          tradeable?: boolean
          value?: number
        }
        Relationships: []
      }
      node_arrival_group: {
        Row: {
          active: boolean
          arrival_seq: number
          created_at: string
          deactivated_at: string | null
          encounter_id: string
          generation: number
          id: string
          party_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arrival_seq?: number
          created_at?: string
          deactivated_at?: string | null
          encounter_id: string
          generation: number
          id?: string
          party_id?: string | null
        }
        Update: {
          active?: boolean
          arrival_seq?: number
          created_at?: string
          deactivated_at?: string | null
          encounter_id?: string
          generation?: number
          id?: string
          party_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "node_arrival_group_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_arrival_group_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      node_boss_ability_cooldown: {
        Row: {
          ability_key: string
          creature_id: string
          encounter_id: string
          next_available_tick: number
          node_creature_id: string
          spawn_seq: number
        }
        ComputedFields: never
        Insert: {
          ability_key: string
          creature_id: string
          encounter_id: string
          next_available_tick: number
          node_creature_id: string
          spawn_seq: number
        }
        Update: {
          ability_key?: string
          creature_id?: string
          encounter_id?: string
          next_available_tick?: number
          node_creature_id?: string
          spawn_seq?: number
        }
        Relationships: [
          {
            foreignKeyName: "node_boss_ability_cooldown_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_boss_ability_cooldown_node_creature_id_fkey"
            columns: ["node_creature_id"]
            isOneToOne: false
            referencedRelation: "node_creature"
            referencedColumns: ["id"]
          },
        ]
      }
      node_creature: {
        Row: {
          created_at: string
          creature_id: string
          died_at: string | null
          encounter_id: string
          engaged: boolean
          hp: number
          id: string
          is_alive: boolean
          last_damaged_at: string | null
          pending_action: Json | null
          spawn_seq: number
          tank_fighter_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creature_id: string
          died_at?: string | null
          encounter_id: string
          engaged?: boolean
          hp: number
          id?: string
          is_alive?: boolean
          last_damaged_at?: string | null
          pending_action?: Json | null
          spawn_seq: number
          tank_fighter_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          creature_id?: string
          died_at?: string | null
          encounter_id?: string
          engaged?: boolean
          hp?: number
          id?: string
          is_alive?: boolean
          last_damaged_at?: string | null
          pending_action?: Json | null
          spawn_seq?: number
          tank_fighter_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_creature_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_creature_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
        ]
      }
      node_death_loot: {
        Row: {
          created_at: string
          creature_id: string
          encounter_id: string
          ground_loot_id: string | null
          id: string
          item_id: string | null
          loot_key: string
          mode: string
          node_creature_id: string
          outcome: string
          spawn_seq: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creature_id: string
          encounter_id: string
          ground_loot_id?: string | null
          id?: string
          item_id?: string | null
          loot_key: string
          mode: string
          node_creature_id: string
          outcome: string
          spawn_seq: number
        }
        Update: {
          created_at?: string
          creature_id?: string
          encounter_id?: string
          ground_loot_id?: string | null
          id?: string
          item_id?: string | null
          loot_key?: string
          mode?: string
          node_creature_id?: string
          outcome?: string
          spawn_seq?: number
        }
        Relationships: [
          {
            foreignKeyName: "node_death_loot_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_death_loot_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_death_loot_ground_loot_id_fkey"
            columns: ["ground_loot_id"]
            isOneToOne: false
            referencedRelation: "node_ground_loot"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_death_loot_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_death_loot_node_creature_id_fkey"
            columns: ["node_creature_id"]
            isOneToOne: false
            referencedRelation: "node_creature"
            referencedColumns: ["id"]
          },
        ]
      }
      node_effect: {
        Row: {
          ability_key: string | null
          config: NonNullable<Json>
          created_at: string
          effect_type: string
          encounter_id: string
          expires_at: string | null
          id: string
          interval_ms: number | null
          is_reservation: boolean
          kind: string
          last_pulse_tick: number | null
          magnitude: number | null
          next_due_at: string | null
          source_character_id: string | null
          source_creature_id: string | null
          stacks: number
          target_character_id: string | null
          target_creature_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ability_key?: string | null
          config?: NonNullable<Json>
          created_at?: string
          effect_type: string
          encounter_id: string
          expires_at?: string | null
          id?: string
          interval_ms?: number | null
          is_reservation?: boolean
          kind: string
          last_pulse_tick?: number | null
          magnitude?: number | null
          next_due_at?: string | null
          source_character_id?: string | null
          source_creature_id?: string | null
          stacks?: number
          target_character_id?: string | null
          target_creature_id?: string | null
          updated_at?: string
        }
        Update: {
          ability_key?: string | null
          config?: NonNullable<Json>
          created_at?: string
          effect_type?: string
          encounter_id?: string
          expires_at?: string | null
          id?: string
          interval_ms?: number | null
          is_reservation?: boolean
          kind?: string
          last_pulse_tick?: number | null
          magnitude?: number | null
          next_due_at?: string | null
          source_character_id?: string | null
          source_creature_id?: string | null
          stacks?: number
          target_character_id?: string | null
          target_creature_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_effect_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_effect_source_character_id_fkey"
            columns: ["source_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_effect_source_creature_id_fkey"
            columns: ["source_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_effect_target_character_id_fkey"
            columns: ["target_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_effect_target_creature_id_fkey"
            columns: ["target_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
        ]
      }
      node_encounter: {
        Row: {
          claim_expires_at: string | null
          claim_token: string | null
          claimed_tick: number | null
          created_at: string
          id: string
          intent_cutoff_seq: number | null
          next_due_at: string
          node_id: string
          state_version: number
          status: string
          stop_reason: string | null
          test_arena_id: string | null
          tick: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_expires_at?: string | null
          claim_token?: string | null
          claimed_tick?: number | null
          created_at?: string
          id?: string
          intent_cutoff_seq?: number | null
          next_due_at?: string
          node_id: string
          state_version?: number
          status?: string
          stop_reason?: string | null
          test_arena_id?: string | null
          tick?: number
          updated_at?: string
        }
        Update: {
          claim_expires_at?: string | null
          claim_token?: string | null
          claimed_tick?: number | null
          created_at?: string
          id?: string
          intent_cutoff_seq?: number | null
          next_due_at?: string
          node_id?: string
          state_version?: number
          status?: string
          stop_reason?: string | null
          test_arena_id?: string | null
          tick?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_encounter_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: true
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_encounter_test_arena_id_fkey"
            columns: ["test_arena_id"]
            isOneToOne: false
            referencedRelation: "combat2_test_arena"
            referencedColumns: ["id"]
          },
        ]
      }
      node_fighter: {
        Row: {
          arrival_group_id: string | null
          character_id: string
          created_at: string
          encounter_id: string
          entry_seq: number
          exit_request_id: string | null
          id: string
          joined_at: string
          left_at: string | null
          party_id_at_entry: string | null
          present: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_group_id?: string | null
          character_id: string
          created_at?: string
          encounter_id: string
          entry_seq?: number
          exit_request_id?: string | null
          id?: string
          joined_at?: string
          left_at?: string | null
          party_id_at_entry?: string | null
          present?: boolean
          updated_at?: string
        }
        Update: {
          arrival_group_id?: string | null
          character_id?: string
          created_at?: string
          encounter_id?: string
          entry_seq?: number
          exit_request_id?: string | null
          id?: string
          joined_at?: string
          left_at?: string | null
          party_id_at_entry?: string | null
          present?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_fighter_arrival_group_id_fkey"
            columns: ["arrival_group_id"]
            isOneToOne: false
            referencedRelation: "node_arrival_group"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_fighter_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_fighter_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_fighter_exit_request_id_fkey"
            columns: ["exit_request_id"]
            isOneToOne: false
            referencedRelation: "node_pending_event"
            referencedColumns: ["id"]
          },
        ]
      }
      node_ground_loot: {
        Row: {
          applied_gems: NonNullable<Json>
          crafted_level: number | null
          creature_name: string | null
          current_durability: number
          dropped_at: string
          dropped_by: string | null
          id: string
          item_id: string
          node_id: string
          stat_override: Json | null
          unique_instance_id: string | null
        }
        ComputedFields: never
        Insert: {
          applied_gems?: NonNullable<Json>
          crafted_level?: number | null
          creature_name?: string | null
          current_durability?: number
          dropped_at?: string
          dropped_by?: string | null
          id?: string
          item_id: string
          node_id: string
          stat_override?: Json | null
          unique_instance_id?: string | null
        }
        Update: {
          applied_gems?: NonNullable<Json>
          crafted_level?: number | null
          creature_name?: string | null
          current_durability?: number
          dropped_at?: string
          dropped_by?: string | null
          id?: string
          item_id?: string
          node_id?: string
          stat_override?: Json | null
          unique_instance_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "node_ground_loot_dropped_by_fkey"
            columns: ["dropped_by"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_ground_loot_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_ground_loot_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_ground_loot_unique_instance_fk"
            columns: ["unique_instance_id"]
            isOneToOne: true
            referencedRelation: "unique_item_instance"
            referencedColumns: ["id"]
          },
        ]
      }
      node_intent: {
        Row: {
          ability_key: string | null
          character_id: string
          created_at: string
          encounter_id: string
          id: string
          intent_kind: string
          reject_reason: string | null
          request_id: string | null
          seq: number
          stance_key: string | null
          status: string
          target_character_id: string | null
          target_creature_id: string | null
          target_entry_seq: number | null
          target_fighter_id: string | null
        }
        ComputedFields: never
        Insert: {
          ability_key?: string | null
          character_id: string
          created_at?: string
          encounter_id: string
          id?: string
          intent_kind?: string
          reject_reason?: string | null
          request_id?: string | null
          seq?: number
          stance_key?: string | null
          status?: string
          target_character_id?: string | null
          target_creature_id?: string | null
          target_entry_seq?: number | null
          target_fighter_id?: string | null
        }
        Update: {
          ability_key?: string | null
          character_id?: string
          created_at?: string
          encounter_id?: string
          id?: string
          intent_kind?: string
          reject_reason?: string | null
          request_id?: string | null
          seq?: number
          stance_key?: string | null
          status?: string
          target_character_id?: string | null
          target_creature_id?: string | null
          target_entry_seq?: number | null
          target_fighter_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "node_intent_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_intent_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_intent_target_character_id_fkey"
            columns: ["target_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_intent_target_creature_id_fkey"
            columns: ["target_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_intent_target_fighter_id_fkey"
            columns: ["target_fighter_id"]
            isOneToOne: false
            referencedRelation: "node_fighter"
            referencedColumns: ["id"]
          },
        ]
      }
      node_participation: {
        Row: {
          character_id: string
          created_at: string
          creature_id: string
          encounter_id: string
          first_at: string
          id: string
          last_at: string
          party_id_at_qualification: string | null
          qualification: string
          qualified_by: string
          spawn_seq: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          creature_id: string
          encounter_id: string
          first_at?: string
          id?: string
          last_at?: string
          party_id_at_qualification?: string | null
          qualification?: string
          qualified_by: string
          spawn_seq: number
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          creature_id?: string
          encounter_id?: string
          first_at?: string
          id?: string
          last_at?: string
          party_id_at_qualification?: string | null
          qualification?: string
          qualified_by?: string
          spawn_seq?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "node_participation_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_participation_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_participation_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
        ]
      }
      node_pending_event: {
        Row: {
          actor_character_id: string | null
          actor_creature_id: string | null
          consumed_at: string | null
          consumed_tick: number | null
          created_at: string
          encounter_id: string
          event_type: string
          id: string
          occurred_at: string
          payload: NonNullable<Json>
          request_id: string | null
          target_character_id: string | null
          target_creature_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_character_id?: string | null
          actor_creature_id?: string | null
          consumed_at?: string | null
          consumed_tick?: number | null
          created_at?: string
          encounter_id: string
          event_type: string
          id?: string
          occurred_at?: string
          payload?: NonNullable<Json>
          request_id?: string | null
          target_character_id?: string | null
          target_creature_id?: string | null
        }
        Update: {
          actor_character_id?: string | null
          actor_creature_id?: string | null
          consumed_at?: string | null
          consumed_tick?: number | null
          created_at?: string
          encounter_id?: string
          event_type?: string
          id?: string
          occurred_at?: string
          payload?: NonNullable<Json>
          request_id?: string | null
          target_character_id?: string | null
          target_creature_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "node_pending_event_actor_character_id_fkey"
            columns: ["actor_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_pending_event_actor_creature_id_fkey"
            columns: ["actor_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_pending_event_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_pending_event_target_character_id_fkey"
            columns: ["target_character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_pending_event_target_creature_id_fkey"
            columns: ["target_creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
        ]
      }
      node_reward_claim: {
        Row: {
          character_id: string
          created_at: string
          creature_id: string
          encounter_id: string | null
          gold_awarded: number
          id: string
          is_killer: boolean
          node_creature_id: string | null
          spawn_seq: number
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          creature_id: string
          encounter_id?: string | null
          gold_awarded?: number
          id?: string
          is_killer?: boolean
          node_creature_id?: string | null
          spawn_seq: number
          xp_awarded?: number
        }
        Update: {
          character_id?: string
          created_at?: string
          creature_id?: string
          encounter_id?: string | null
          gold_awarded?: number
          id?: string
          is_killer?: boolean
          node_creature_id?: string | null
          spawn_seq?: number
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "node_reward_claim_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_reward_claim_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_reward_claim_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "node_reward_claim_node_creature_id_fkey"
            columns: ["node_creature_id"]
            isOneToOne: false
            referencedRelation: "node_creature"
            referencedColumns: ["id"]
          },
        ]
      }
      node_tick_batch: {
        Row: {
          created_at: string
          encounter_id: string
          events: NonNullable<Json>
          id: string
          tick: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encounter_id: string
          events?: NonNullable<Json>
          id?: string
          tick: number
        }
        Update: {
          created_at?: string
          encounter_id?: string
          events?: NonNullable<Json>
          id?: string
          tick?: number
        }
        Relationships: [
          {
            foreignKeyName: "node_tick_batch_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "node_encounter"
            referencedColumns: ["id"]
          },
        ]
      }
      node_tick_log: {
        Row: {
          build_id: string | null
          created_at: string
          elapsed_ms: number | null
          encounter_id: string | null
          failure_code: string | null
          id: number
          result_kind: string | null
          tick: number | null
        }
        ComputedFields: never
        Insert: {
          build_id?: string | null
          created_at?: string
          elapsed_ms?: number | null
          encounter_id?: string | null
          failure_code?: string | null
          id?: number
          result_kind?: string | null
          tick?: number | null
        }
        Update: {
          build_id?: string | null
          created_at?: string
          elapsed_ms?: number | null
          encounter_id?: string | null
          failure_code?: string | null
          id?: number
          result_kind?: string | null
          tick?: number | null
        }
        Relationships: []
      }
      nodes: {
        Row: {
          area_id: string | null
          class_hall: string | null
          connections: NonNullable<Json>
          created_at: string
          description: string
          id: string
          illustration_metadata: Json | null
          illustration_url: string | null
          is_blacksmith: boolean
          is_heraldry: boolean
          is_inn: boolean
          is_jewelcrafter: boolean
          is_marketplace: boolean
          is_public_teleport: boolean
          is_soulforge: boolean
          is_stonebinder: boolean
          is_teleport: boolean
          is_trainer: boolean
          is_vendor: boolean
          name: string
          region_id: string
          searchable_items: NonNullable<Json>
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          class_hall?: string | null
          connections?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          is_blacksmith?: boolean
          is_heraldry?: boolean
          is_inn?: boolean
          is_jewelcrafter?: boolean
          is_marketplace?: boolean
          is_public_teleport?: boolean
          is_soulforge?: boolean
          is_stonebinder?: boolean
          is_teleport?: boolean
          is_trainer?: boolean
          is_vendor?: boolean
          name?: string
          region_id: string
          searchable_items?: NonNullable<Json>
          x?: number
          y?: number
        }
        Update: {
          area_id?: string | null
          class_hall?: string | null
          connections?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          is_blacksmith?: boolean
          is_heraldry?: boolean
          is_inn?: boolean
          is_jewelcrafter?: boolean
          is_marketplace?: boolean
          is_public_teleport?: boolean
          is_soulforge?: boolean
          is_stonebinder?: boolean
          is_teleport?: boolean
          is_trainer?: boolean
          is_vendor?: boolean
          name?: string
          region_id?: string
          searchable_items?: NonNullable<Json>
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "nodes_class_hall_fkey"
            columns: ["class_hall"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["class_key"]
          },
          {
            foreignKeyName: "nodes_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      npcs: {
        Row: {
          created_at: string
          description: string
          dialogue: string
          dialogue_topics: NonNullable<Json>
          id: string
          name: string
          node_id: string | null
          service_role: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          dialogue?: string
          dialogue_topics?: NonNullable<Json>
          id?: string
          name: string
          node_id?: string | null
          service_role?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          dialogue?: string
          dialogue_topics?: NonNullable<Json>
          id?: string
          name?: string
          node_id?: string | null
          service_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "npcs_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      parties: {
        Row: {
          created_at: string
          id: string
          leader_id: string
          tank_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          leader_id: string
          tank_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          leader_id?: string
          tank_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parties_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parties_tank_id_fkey"
            columns: ["tank_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      party_combat_log: {
        Row: {
          character_name: string | null
          created_at: string
          event: Json | null
          id: string
          message: string
          node_id: string | null
          party_id: string
        }
        ComputedFields: never
        Insert: {
          character_name?: string | null
          created_at?: string
          event?: Json | null
          id?: string
          message: string
          node_id?: string | null
          party_id: string
        }
        Update: {
          character_name?: string | null
          created_at?: string
          event?: Json | null
          id?: string
          message?: string
          node_id?: string | null
          party_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_combat_log_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "party_combat_log_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      party_members: {
        Row: {
          character_id: string
          id: string
          is_following: boolean
          joined_at: string
          party_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          id?: string
          is_following?: boolean
          joined_at?: string
          party_id: string
          status?: string
        }
        Update: {
          character_id?: string
          id?: string
          is_following?: boolean
          joined_at?: string
          party_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_members_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "party_members_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "parties"
            referencedColumns: ["id"]
          },
        ]
      }
      party_operation_request: {
        Row: {
          actor_character_id: string
          caller_id: string
          created_at: string
          membership_id: string | null
          operation: string
          party_id: string | null
          request_id: string
          result: Json | null
          target_character_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_character_id: string
          caller_id: string
          created_at?: string
          membership_id?: string | null
          operation: string
          party_id?: string | null
          request_id: string
          result?: Json | null
          target_character_id?: string | null
        }
        Update: {
          actor_character_id?: string
          caller_id?: string
          created_at?: string
          membership_id?: string | null
          operation?: string
          party_id?: string | null
          request_id?: string
          result?: Json | null
          target_character_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          full_name: string | null
          has_accepted_oath: boolean
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          full_name?: string | null
          has_accepted_oath?: boolean
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          full_name?: string | null
          has_accepted_oath?: boolean
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      progression_character_state: {
        Row: {
          cha_invested: number
          character_id: string
          con_invested: number
          dex_invested: number
          int_invested: number
          opaque_baseline: NonNullable<Json>
          str_invested: number
          version: number
          wis_invested: number
        }
        ComputedFields: never
        Insert: {
          cha_invested?: number
          character_id: string
          con_invested?: number
          dex_invested?: number
          int_invested?: number
          opaque_baseline: NonNullable<Json>
          str_invested?: number
          version?: number
          wis_invested?: number
        }
        Update: {
          cha_invested?: number
          character_id?: string
          con_invested?: number
          dex_invested?: number
          int_invested?: number
          opaque_baseline?: NonNullable<Json>
          str_invested?: number
          version?: number
          wis_invested?: number
        }
        Relationships: [
          {
            foreignKeyName: "progression_character_state_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: true
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      progression_class_growth_milestone: {
        Row: {
          applied_deltas: NonNullable<Json>
          character_id: string
          class_key: string
          config_fingerprint: string
          destination_level: number
          event_id: string
          is_classless: boolean
          source: string
        }
        ComputedFields: never
        Insert: {
          applied_deltas: NonNullable<Json>
          character_id: string
          class_key: string
          config_fingerprint: string
          destination_level: number
          event_id: string
          is_classless: boolean
          source: string
        }
        Update: {
          applied_deltas?: NonNullable<Json>
          character_id?: string
          class_key?: string
          config_fingerprint?: string
          destination_level?: number
          event_id?: string
          is_classless?: boolean
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "progression_class_growth_mile_character_id_source_event_id_fkey"
            columns: ["character_id", "source", "event_id"]
            isOneToOne: false
            referencedRelation: "progression_receipt"
            referencedColumns: ["character_id", "source", "event_id"]
          },
          {
            foreignKeyName: "progression_class_growth_milestone_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "progression_character_state"
            referencedColumns: ["character_id"]
          },
        ]
      }
      progression_command_control: {
        Row: {
          allocation_enabled: boolean
          enabled: boolean
          join_enabled: boolean
          respec_enabled: boolean
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          allocation_enabled?: boolean
          enabled?: boolean
          join_enabled?: boolean
          respec_enabled?: boolean
          singleton?: boolean
        }
        Update: {
          allocation_enabled?: boolean
          enabled?: boolean
          join_enabled?: boolean
          respec_enabled?: boolean
          singleton?: boolean
        }
        Relationships: []
      }
      progression_receipt: {
        Row: {
          character_id: string
          event_id: string
          operation: string
          receipt: NonNullable<Json>
          request: NonNullable<Json>
          source: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          event_id: string
          operation: string
          receipt: NonNullable<Json>
          request: NonNullable<Json>
          source: string
        }
        Update: {
          character_id?: string
          event_id?: string
          operation?: string
          receipt?: NonNullable<Json>
          request?: NonNullable<Json>
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "progression_receipt_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "progression_character_state"
            referencedColumns: ["character_id"]
          },
        ]
      }
      progression_renown_key: {
        Row: {
          active: boolean
          key_material: string
          key_version: number
        }
        ComputedFields: never
        Insert: {
          active: boolean
          key_material: string
          key_version: number
        }
        Update: {
          active?: boolean
          key_material?: string
          key_version?: number
        }
        Relationships: []
      }
      progression_respec_milestone: {
        Row: {
          character_id: string
          event_id: string
          level: number
          source: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          event_id: string
          level: number
          source: string
        }
        Update: {
          character_id?: string
          event_id?: string
          level?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "progression_respec_milestone_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "progression_character_state"
            referencedColumns: ["character_id"]
          },
          {
            foreignKeyName: "progression_respec_milestone_character_id_source_event_id_fkey"
            columns: ["character_id", "source", "event_id"]
            isOneToOne: false
            referencedRelation: "progression_receipt"
            referencedColumns: ["character_id", "source", "event_id"]
          },
        ]
      }
      races: {
        Row: {
          admin_notes: string | null
          cha: number
          con: number
          created_at: string
          description: string
          dex: number
          int: number
          is_selectable: boolean
          label: string
          portrait_notes: string
          race_key: string
          sort_order: number
          status: string
          str: number
          updated_at: string
          wis: number
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          cha?: number
          con?: number
          created_at?: string
          description?: string
          dex?: number
          int?: number
          is_selectable?: boolean
          label: string
          portrait_notes?: string
          race_key: string
          sort_order?: number
          status?: string
          str?: number
          updated_at?: string
          wis?: number
        }
        Update: {
          admin_notes?: string | null
          cha?: number
          con?: number
          created_at?: string
          description?: string
          dex?: number
          int?: number
          is_selectable?: boolean
          label?: string
          portrait_notes?: string
          race_key?: string
          sort_order?: number
          status?: string
          str?: number
          updated_at?: string
          wis?: number
        }
        Relationships: []
      }
      regions: {
        Row: {
          created_at: string
          description: string
          direction: string | null
          id: string
          illustration_metadata: Json | null
          illustration_url: string | null
          max_level: number
          min_level: number
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          direction?: string | null
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          max_level?: number
          min_level?: number
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string
          direction?: string | null
          id?: string
          illustration_metadata?: Json | null
          illustration_url?: string | null
          max_level?: number
          min_level?: number
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      roadmap_items: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          is_done: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          is_done?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          is_done?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      simulation_pause_state: {
        Row: {
          id: number
          last_sim_at_ms: number | null
          resumed_at_ms: number | null
          suspended_at_ms: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          last_sim_at_ms?: number | null
          resumed_at_ms?: number | null
          suspended_at_ms?: number | null
          updated_at?: string
        }
        Update: {
          id?: number
          last_sim_at_ms?: number | null
          resumed_at_ms?: number | null
          suspended_at_ms?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      summon_requests: {
        Row: {
          cp_cost: number
          created_at: string
          expires_at: string
          id: string
          status: string
          summoner_id: string
          summoner_node_id: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          cp_cost?: number
          created_at?: string
          expires_at?: string
          id?: string
          status?: string
          summoner_id: string
          summoner_node_id: string
          target_id: string
        }
        Update: {
          cp_cost?: number
          created_at?: string
          expires_at?: string
          id?: string
          status?: string
          summoner_id?: string
          summoner_node_id?: string
          target_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "summon_requests_summoner_id_fkey"
            columns: ["summoner_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "summon_requests_summoner_node_id_fkey"
            columns: ["summoner_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "summon_requests_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      unique_item_instance: {
        Row: {
          created_at: string
          id: string
          item_id: string
          location_id: string
          location_kind: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          location_id: string
          location_kind: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          location_id?: string
          location_kind?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unique_item_instance_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: true
            referencedRelation: "items"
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
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendor_inventory: {
        Row: {
          created_at: string
          id: string
          item_id: string
          node_id: string
          price: number
          stock: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          node_id: string
          price?: number
          stock?: number
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          node_id?: string
          price?: number
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "vendor_inventory_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_inventory_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      weapon_progression_config: {
        Row: {
          id: number
          tier1_level: number
          tier2_level: number
          tier3_level: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          tier1_level?: number
          tier2_level?: number
          tier3_level?: number
          updated_at?: string
        }
        Update: {
          id?: number
          tier1_level?: number
          tier2_level?: number
          tier3_level?: number
          updated_at?: string
        }
        Relationships: []
      }
      world_heartbeat_run: {
        Row: {
          candidate_count: number | null
          cleanup_classification: string
          cleanup_deleted: number
          completed_at: string | null
          dispatch_classification: string | null
          dispatch_completed_at: string | null
          heartbeat_id: number
          more_may_remain: boolean | null
          processed_count: number | null
          scheduler_classification: string
          scheduler_eligible: boolean
          settlement_bucket: string
          settlement_kind: string | null
          settlement_steps: number | null
          started_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          candidate_count?: number | null
          cleanup_classification?: string
          cleanup_deleted?: number
          completed_at?: string | null
          dispatch_classification?: string | null
          dispatch_completed_at?: string | null
          heartbeat_id?: never
          more_may_remain?: boolean | null
          processed_count?: number | null
          scheduler_classification?: string
          scheduler_eligible: boolean
          settlement_bucket: string
          settlement_kind?: string | null
          settlement_steps?: number | null
          started_at?: string
          updated_at?: string
        }
        Update: {
          candidate_count?: number | null
          cleanup_classification?: string
          cleanup_deleted?: number
          completed_at?: string | null
          dispatch_classification?: string | null
          dispatch_completed_at?: string | null
          heartbeat_id?: never
          more_may_remain?: boolean | null
          processed_count?: number | null
          scheduler_classification?: string
          scheduler_eligible?: boolean
          settlement_bucket?: string
          settlement_kind?: string | null
          settlement_steps?: number | null
          started_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      world_slumber_log: {
        Row: {
          awake_characters: number
          changed_at: string
          id: number
          state: string
        }
        ComputedFields: never
        Insert: {
          awake_characters?: number
          changed_at?: string
          id?: number
          state: string
        }
        Update: {
          awake_characters?: number
          changed_at?: string
          id?: number
          state?: string
        }
        Relationships: []
      }
      world_state: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          state: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          state?: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          state?: string
        }
        Relationships: []
      }
      xp_boost: {
        Row: {
          activated_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          multiplier: number
        }
        ComputedFields: never
        Insert: {
          activated_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          multiplier?: number
        }
        Update: {
          activated_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          multiplier?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _family_name_is_reserved: { Args: { _key: string }; Returns: boolean }
      ability_config_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ability_damage_type_keys: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      ability_damaging_mechanics: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      ability_key_is_stance: { Args: { _key: string }; Returns: boolean }
      ability_mechanic_params: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ability_roll_based_mechanics: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      accept_party_invite: {
        Args: { _membership_id: string }
        Returns: undefined
      }
      accept_summon: { Args: { _request_id: string }; Returns: undefined }
      activate_cheat_xp_boost: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      activate_stance: {
        Args: { p_character_id: string; p_stance_key: string; p_tier: number }
        Returns: Json
      }
      add_material: {
        Args: { _character_id: string; _delta: number; _key: string }
        Returns: number
      }
      admin_area_type_rename: {
        Args: {
          _color: string
          _request_id: string
          _source_name: string
          _target_name: string
        }
        Returns: Json
      }
      admin_cancel_listing: { Args: { p_listing_id: string }; Returns: boolean }
      admin_create_adjacent_node: {
        Args: {
          _direction: string
          _expected_parent_connections: Json
          _node_fields: Json
          _parent_node_id: string
          _request_id: string
        }
        Returns: Json
      }
      admin_create_region_with_initial_node: {
        Args: {
          _create_initial_node: boolean
          _max_level: number
          _min_level: number
          _region_description: string
          _region_name: string
          _request_id: string
        }
        Returns: Json
      }
      admin_creature_mutate: {
        Args: {
          _action: string
          _creature_id: string
          _expected: Json
          _patch: Json
        }
        Returns: Json
      }
      admin_material_grant: {
        Args: {
          _actor: string
          _amount: number
          _character: string
          _material: string
          _reason: string
          _request: string
        }
        Returns: Json
      }
      admin_material_grant_log_expire_internal: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_mutate_loot_table: {
        Args: {
          _desired_entries: Json
          _desired_name: string
          _expected_creature_ids: Json
          _expected_entries: Json
          _expected_table: Json
          _loot_table_id: string
          _operation: string
          _request_id: string
        }
        Returns: Json
      }
      admin_mutate_nodes_batch: {
        Args: { _mutations: Json; _request_id: string }
        Returns: Json
      }
      admin_mutate_reciprocal_node_connection: {
        Args: {
          _desired_direction: string
          _desired_hidden: boolean
          _desired_source_directional_metadata: Json
          _expected_source_entry: Json
          _expected_target_entry: Json
          _operation: string
          _request_id: string
          _source_node_id: string
          _target_node_id: string
        }
        Returns: Json
      }
      admin_respec_award: {
        Args: {
          _actor: string
          _amount: number
          _character: string
          _reason: string
          _request: string
        }
        Returns: Json
      }
      admin_respec_award_internal: {
        Args: {
          _actor: string
          _amount: number
          _character: string
          _reason: string
          _request: string
        }
        Returns: Json
      }
      admin_respec_award_log_expire_internal: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_teleport: {
        Args: { _character_id: string; _node_id: string }
        Returns: undefined
      }
      apply_contract_complete: {
        Args: { _character_id: string; _new_count: number }
        Returns: undefined
      }
      apply_crafting_xp: {
        Args: { p_character_id: string; p_xp: number }
        Returns: Json
      }
      apply_family_to_character: {
        Args: { _character_id: string; _display: string }
        Returns: Json
      }
      apply_force_shield_regen: {
        Args: { _character_id: string }
        Returns: Json
      }
      area_type_placeholder_url: {
        Args: { _area_type: string }
        Returns: string
      }
      arm_effects_catchup_for_node: {
        Args: { _node_id: string }
        Returns: boolean
      }
      assassin_abandon_contract: {
        Args: { _character_id: string }
        Returns: undefined
      }
      assassin_take_contract: { Args: { _character_id: string }; Returns: Json }
      assert_loadout_swap_allowed: {
        Args: { _character_id: string; _role_id: string }
        Returns: undefined
      }
      award_class_bond: {
        Args: { _amount: number; _character_id: string; _class: string }
        Returns: number
      }
      award_class_bond_for_kill: {
        Args: {
          _character_id: string
          _creature_level: number
          _is_boss?: boolean
        }
        Returns: number
      }
      award_party_member:
        | {
            Args: { _character_id: string; _gold: number; _xp: number }
            Returns: undefined
          }
        | {
            Args: {
              _bhp?: number
              _character_id: string
              _gold: number
              _salvage?: number
              _xp: number
            }
            Returns: undefined
          }
      base_craft_internal: {
        Args: {
          _actor: string
          _character_id: string
          _completion_id: string
          _item_id: string
        }
        Returns: Json
      }
      buy_unique_listing: {
        Args: { p_character_id: string; p_listing_id: string }
        Returns: Json
      }
      buy_vendor_item:
        | {
            Args: { p_character_id: string; p_vendor_item_id: string }
            Returns: boolean
          }
        | {
            Args: {
              p_character_id: string
              p_price: number
              p_vendor_item_id: string
            }
            Returns: boolean
          }
      cancel_combat_action: {
        Args: { _id: string; _reason?: string }
        Returns: undefined
      }
      cancel_family_request: { Args: { _request_id: string }; Returns: Json }
      cancel_unique_listing: {
        Args: { p_character_id: string; p_listing_id: string }
        Returns: boolean
      }
      catchup_scope_check: {
        Args: { _character_id: string; _node_id: string; _user_id: string }
        Returns: string
      }
      change_family_at_heraldry: {
        Args: { _character_id: string; _display: string }
        Returns: Json
      }
      character_can_use_ability: {
        Args: { _ability_key: string; _character_id: string }
        Returns: boolean
      }
      character_create: {
        Args: {
          _ac: number
          _cha: number
          _class: string
          _con: number
          _dex: number
          _gender: string
          _hp: number
          _int: number
          _is_classless?: boolean
          _max_hp: number
          _name: string
          _race: string
          _str: number
          _wis: number
        }
        Returns: {
          ac: number
          active_contract: Json | null
          bhp: number
          bhp_trained: NonNullable<Json>
          cha: number
          class: string
          combat_trace_enabled: boolean
          con: number
          contracts_completed: number
          cp: number
          created_at: string
          crown_item_created: boolean
          current_node_id: string | null
          deleted_at: string | null
          dex: number
          family_changed_after_creation: boolean
          family_id: string | null
          family_name: string | null
          gender: Database["public"]["Enums"]["character_gender"]
          gold: number
          hp: number
          id: string
          int: number
          is_classless: boolean
          king_slayer_at: string | null
          last_death_at: string | null
          last_death_log: Json | null
          last_online: string
          level: number
          lifecycle_version: number
          max_cp: number
          max_hp: number
          max_mp: number
          movement_locked_until: string | null
          mp: number
          name: string
          portrait_generated_at: string | null
          portrait_metadata: NonNullable<Json>
          portrait_url: string
          race: string
          reserved_buffs: NonNullable<Json>
          respec_points: number
          restore_until: string | null
          rp_total_earned: number
          soulforged_item_created: boolean
          soulring_inventory_id: string | null
          soulring_tier: number
          stance_state: NonNullable<Json>
          str: number
          unspent_stat_points: number
          updated_at: string
          user_id: string
          wimp_direction: string | null
          wimp_hp_threshold: number
          wis: number
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "characters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      character_create_c2: {
        Args: {
          _expected_revision: string
          _gender: string
          _name: string
          _race: string
          _reason: string
          _request: string
          _target: string
        }
        Returns: Json
      }
      character_create_c2_internal: {
        Args: {
          _expected_revision: string
          _gender: string
          _name: string
          _race: string
          _reason: string
          _request: string
          _target: string
        }
        Returns: Json
      }
      character_creation_capacity: { Args: { _target?: string }; Returns: Json }
      character_creation_expire_receipts_internal: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      character_inventory_action: {
        Args: {
          _action: string
          _character_id: string
          _inventory_id: string
          _request_id: string
          _slot: string
        }
        Returns: Json
      }
      character_lifecycle_command: {
        Args: {
          _character: string
          _expected_version: number
          _operation: string
          _reason: string
          _request: string
        }
        Returns: Json
      }
      character_lifecycle_expire_receipts_internal: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      character_lifecycle_purge_internal: {
        Args: { _character: string }
        Returns: undefined
      }
      character_lifecycle_quiescent_internal: {
        Args: { _character: string }
        Returns: undefined
      }
      character_purge_preflight_internal: {
        Args: { _character: string }
        Returns: Json
      }
      character_receipt_maintenance_internal: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      character_repair: {
        Args: {
          _character_id: string
          _inventory_id: string
          _provider: string
          _request_id: string
        }
        Returns: Json
      }
      character_special_travel: {
        Args: {
          _character_id: string
          _destination_node_id: string
          _kind: string
          _request_id: string
        }
        Returns: Json
      }
      character_sync_derived_internal: {
        Args: {
          _character: string
          _level_gained: boolean
          _was_alive: boolean
        }
        Returns: Json
      }
      character_waymark_state: {
        Args: { _character_id: string; _touch?: boolean }
        Returns: Json
      }
      check_family_name: { Args: { _display: string }; Returns: Json }
      claim_encounter_tick: {
        Args: {
          _caller: string
          _encounter_id: string
          _lease_ms: number
          _rate_ms: number
          _supported_modes: string[]
        }
        Returns: Json
      }
      cleanup_ground_loot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      clear_ability_loadout: {
        Args: { _character_id: string; _role_id: string }
        Returns: undefined
      }
      clear_stances: { Args: { p_character_id: string }; Returns: Json }
      collect_marketplace_payouts: {
        Args: { p_character_id: string }
        Returns: Json
      }
      combat_enter: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat_enter_without_canary_gate: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat_enter_without_engagement_gate: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat_flee: {
        Args: {
          _character_id: string
          _encounter_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat_intent: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_character_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_intent_without_ability_support_gate: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_intent_without_basic_attack: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_intent_without_character_stances: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_character_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_intent_without_global_lock_order: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_character_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_intent_without_spendable_cp_preflight: {
        Args: {
          _ability_key: string
          _character_id: string
          _encounter_id: string
          _intent_kind: string
          _request_id: string
          _stance_key: string
          _target_character_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat_mode_is_open: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      combat_soak_access_check: {
        Args: { _character_id: string; _node_id: string }
        Returns: boolean
      }
      combat2_apply_claim_progression_internal: {
        Args: { _claim: string; _encounter: string }
        Returns: Json
      }
      combat2_arrive_after_relocation: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat2_change_stance: {
        Args: {
          _ability_key: string
          _action: string
          _character_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_character_stances: {
        Args: { _character_id: string }
        Returns: Json
      }
      combat2_delivery_authorized: {
        Args: { _character_id: string; _encounter_id: string }
        Returns: boolean
      }
      combat2_delivery_visible: {
        Args: { _encounter_id: string }
        Returns: boolean
      }
      combat2_depart: {
        Args: {
          _character_id: string
          _destination_node_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_depart_without_canary_gate: {
        Args: {
          _character_id: string
          _destination_node_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_depart_without_immediate_transition: {
        Args: {
          _character_id: string
          _destination_node_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_departure_state: {
        Args: { _character_id: string }
        Returns: Json
      }
      combat2_diagnostic_export: {
        Args: { _session_id: string }
        Returns: Json
      }
      combat2_diagnostic_record_server_event: {
        Args: {
          _elapsed_ms?: number
          _encounter_id?: string
          _event_type: string
          _intent_id?: string
          _node_id?: string
          _outcome?: string
          _request_id?: string
          _session_id: string
          _tick?: number
        }
        Returns: undefined
      }
      combat2_diagnostic_record_server_event_with_heartbeat: {
        Args: {
          _elapsed_ms: number
          _encounter_id: string
          _event_type: string
          _heartbeat_id: number
          _intent_id: string
          _node_id: string
          _outcome: string
          _request_id: string
          _session_id: string
          _tick: number
        }
        Returns: undefined
      }
      combat2_diagnostic_record_server_events: {
        Args: { _events: Json; _session_id: string }
        Returns: Json
      }
      combat2_diagnostic_sessions_for_candidates: {
        Args: { _candidates: Json }
        Returns: Json
      }
      combat2_diagnostic_start: {
        Args: {
          _character_id: string
          _encounter_id?: string
          _node_id: string
        }
        Returns: Json
      }
      combat2_diagnostic_stop: { Args: { _session_id: string }; Returns: Json }
      combat2_dispatch_scheduler_disable: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      combat2_dispatch_scheduler_eligible: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      combat2_dispatch_scheduler_enable: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      combat2_dispatch_scheduler_fire: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      combat2_dispatch_scheduler_fire_without_heartbeat_identity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      combat2_dispatch_scheduler_fire_without_resource_settlement: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      combat2_due_nodes: { Args: { _limit?: number }; Returns: Json }
      combat2_due_nodes_claim_first: {
        Args: { _lease_ms?: number; _limit?: number }
        Returns: Json
      }
      combat2_due_nodes_without_canary_gate: {
        Args: { _limit?: number }
        Returns: Json
      }
      combat2_engage: {
        Args: {
          _character_id: string
          _request_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat2_finish_immediate_departure: {
        Args: { _request_id: string }
        Returns: Json
      }
      combat2_finish_immediate_party_departure: {
        Args: { _request_id: string }
        Returns: Json
      }
      combat2_heartbeat_record_dispatch: {
        Args: {
          _candidate_count: number
          _classification: string
          _heartbeat_id: number
          _more_may_remain: boolean
          _processed_count: number
        }
        Returns: Json
      }
      combat2_hostile_action: {
        Args: {
          _ability_key: string
          _character_id: string
          _intent_kind: string
          _request_id: string
          _target_creature_id: string
        }
        Returns: Json
      }
      combat2_movement_scope_eligible: {
        Args: { _destination: string; _origin: string }
        Returns: boolean
      }
      combat2_node_runtime_eligible: {
        Args: { _node_id: string }
        Returns: boolean
      }
      combat2_party_depart: {
        Args: {
          _destination_node_id: string
          _leader_character_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_party_depart_without_canary_gate: {
        Args: {
          _destination_node_id: string
          _leader_character_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_party_depart_without_immediate_transition: {
        Args: {
          _destination_node_id: string
          _leader_character_id: string
          _request_id: string
        }
        Returns: Json
      }
      combat2_party_departure_result: {
        Args: { _request_id: string }
        Returns: Json
      }
      combat2_party_departure_state: {
        Args: { _character_id: string }
        Returns: Json
      }
      combat2_party_preflight: {
        Args: { _character_id: string; _node_id: string }
        Returns: Json
      }
      combat2_presence_heartbeat: {
        Args: { _character_id: string }
        Returns: Json
      }
      combat2_provision_worker_secret: {
        Args: { _secret: string }
        Returns: Json
      }
      combat2_refresh_tanks: {
        Args: { _encounter_id: string }
        Returns: string
      }
      combat2_regenerate_force_shields: {
        Args: { _now: string; _settlement_steps: number }
        Returns: number
      }
      combat2_respawn: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat2_respawn_without_canary_gate: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      combat2_restore_arena_stances: {
        Args: { _arena_id: string }
        Returns: undefined
      }
      combat2_seed_spawns: {
        Args: { _encounter_id: string; _node_id: string }
        Returns: undefined
      }
      combat2_session_access: {
        Args: { _character_id: string; _node_id: string }
        Returns: Json
      }
      combat2_special_transition_conflict: {
        Args: { _character_id: string; _node_id: string }
        Returns: boolean
      }
      combat2_stance_reserved_cp: {
        Args: { _character_id: string; _max_cp: number }
        Returns: number
      }
      combat2_sync: {
        Args: {
          _after_tick?: number
          _character_id: string
          _encounter_id: string
          _limit?: number
        }
        Returns: Json
      }
      combat2_sync_without_allies: {
        Args: {
          _after_tick?: number
          _character_id: string
          _encounter_id: string
          _limit?: number
        }
        Returns: Json
      }
      combat2_sync_without_autoattack: {
        Args: {
          _after_tick?: number
          _character_id: string
          _encounter_id: string
          _limit?: number
        }
        Returns: Json
      }
      combat2_sync_without_dynamic_boss_casts: {
        Args: {
          _after_tick?: number
          _character_id: string
          _encounter_id: string
          _limit?: number
        }
        Returns: Json
      }
      combat2_test_admin_allowed: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      combat2_test_admin_relocate: {
        Args: {
          _arena_id: string
          _character_id: string
          _destination_node_id: string
        }
        Returns: Json
      }
      combat2_test_arena_access_allowed: {
        Args: { _character_id: string; _node_id: string; _user_id: string }
        Returns: boolean
      }
      combat2_test_emergency_shutdown: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_environment_close: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_environment_start: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_finalize_pending_events: {
        Args: { _arena_id: string }
        Returns: number
      }
      combat2_test_grant: {
        Args: { _arena_id: string; _character_id: string; _user_id: string }
        Returns: Json
      }
      combat2_test_node_visible: {
        Args: { _node_id: string }
        Returns: boolean
      }
      combat2_test_presence_heartbeat: {
        Args: { _arena_id: string; _character_id: string }
        Returns: Json
      }
      combat2_test_region_visible: {
        Args: { _region_id: string }
        Returns: boolean
      }
      combat2_test_relocate: {
        Args: { _character_id: string; _destination_node_id: string }
        Returns: Json
      }
      combat2_test_reset: {
        Args: {
          _arena_id: string
          _confirm_destroy_diagnostics: boolean
          _request_id: string
        }
        Returns: Json
      }
      combat2_test_reset_without_character_stances: {
        Args: {
          _arena_id: string
          _confirm_destroy_diagnostics: boolean
          _request_id: string
        }
        Returns: Json
      }
      combat2_test_reset_without_presence_gate: {
        Args: {
          _arena_id: string
          _confirm_destroy_diagnostics: boolean
          _request_id: string
        }
        Returns: Json
      }
      combat2_test_revoke: {
        Args: { _arena_id: string; _character_id: string; _user_id: string }
        Returns: Json
      }
      combat2_test_run_report: {
        Args: {
          _after_seq?: number
          _arena_id: string
          _limit?: number
          _run_id?: string
        }
        Returns: Json
      }
      combat2_test_run_start: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_run_stop: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_runtime_status: {
        Args: { _arena_id: string }
        Returns: Json
      }
      combat2_test_safe_event: { Args: { _event: Json }; Returns: Json }
      combat2_test_session_access: {
        Args: { _character_id: string; _node_id: string }
        Returns: Json
      }
      combat2_test_status: { Args: { _arena_id: string }; Returns: Json }
      combat2_test_stop: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_stop_without_character_stances: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      combat2_test_stop_without_event_finalization: {
        Args: { _arena_id: string; _request_id: string }
        Returns: Json
      }
      commit_encounter_tick_v2: {
        Args: {
          _batch_id: string
          _claim_token: string
          _encounter_id: string
          _encounter_version: number
          _proposed: Json
          _snapshot_digest: Json
          _snapshot_scope: Json
          _snapshot_version: number
          _tick: number
        }
        Returns: Json
      }
      commit_encounter_tick_v3: {
        Args: {
          _batch_id: string
          _claim_token: string
          _encounter_id: string
          _encounter_version: number
          _proposed: Json
          _reserved_boundary_at?: number
          _snapshot_digest: Json
          _snapshot_scope: Json
          _snapshot_version: number
          _tick: number
        }
        Returns: Json
      }
      consume_maps_for_node: {
        Args: { _character_id: string; _node_id: string }
        Returns: number
      }
      consume_material: {
        Args: { _character_id: string; _delta: number; _key: string }
        Returns: boolean
      }
      creature_admin_boss_valid: { Args: { cast_doc: Json }; Returns: boolean }
      creature_admin_cover: {
        Args: { cid: string; destination?: string }
        Returns: undefined
      }
      creature_admin_referenced: { Args: { cid: string }; Returns: boolean }
      creature_familiarity_apply_reward_internal: {
        Args: { _reward_claim_id: string }
        Returns: Json
      }
      creature_familiarity_family_rank: {
        Args: {
          _character_id: string
          _experience: number
          _family_id: string
          _thresholds: number[]
        }
        Returns: number
      }
      creature_familiarity_rank: {
        Args: { _experience: number; _thresholds: number[] }
        Returns: number
      }
      creature_hp_account: { Args: { coverage: Json }; Returns: undefined }
      creature_hp_cover: {
        Args: { input_actors: string[]; input_nodes: string[] }
        Returns: Json
      }
      creature_hp_discover: {
        Args: { input_actors: string[]; input_nodes: string[] }
        Returns: Json
      }
      creature_hp_maintain: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      creature_regen_blocked: { Args: { cid: string }; Returns: boolean }
      creature_regen_settle: {
        Args: { cid: string; cutoff: string }
        Returns: undefined
      }
      crown_king_slayer: { Args: { _character_id: string }; Returns: undefined }
      damage_party_member: {
        Args: { _character_id: string; _damage: number }
        Returns: number
      }
      decline_summon: { Args: { _request_id: string }; Returns: undefined }
      degrade_party_member_equipment: {
        Args: { _character_id: string }
        Returns: undefined
      }
      delete_character_cascade: {
        Args: { _character_id: string }
        Returns: string
      }
      drop_item_to_ground: {
        Args: { p_character_id: string; p_inventory_id: string }
        Returns: boolean
      }
      drop_stance: {
        Args: { p_character_id: string; p_stance_key: string }
        Returns: Json
      }
      effects_catchup_credential_health: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      effects_catchup_dispatch_one: {
        Args: { _encounter_id: string }
        Returns: Json
      }
      effects_catchup_reconcile: { Args: { _max?: number }; Returns: Json }
      effects_catchup_send: {
        Args: {
          _dispatch_id: string
          _due_at_ms: number
          _encounter_id: string
          _generation: number
          _node_id: string
        }
        Returns: number
      }
      effects_dispatch_token_check: {
        Args: { _token_sha256: string }
        Returns: boolean
      }
      effects_due_dispatch: { Args: { _max_scopes?: number }; Returns: Json }
      effects_due_scopes: {
        Args: { _limit?: number; _now_ms?: number }
        Returns: {
          due_at_ms: number
          due_count: number
          earliest_ms: number
          encounter_id: string
          live_owner: boolean
          node_id: string
          pending_count: number
        }[]
      }
      effects_scope_grant_check: {
        Args: { _encounter_id: string; _node_id: string }
        Returns: boolean
      }
      effects_scope_revalidate: {
        Args: { _due_at_ms?: number; _encounter_id: string; _node_id: string }
        Returns: string
      }
      effects_transport_snapshot: { Args: { _node_id?: string }; Returns: Json }
      encounter_apply_character_damage: {
        Args: {
          _amount: number
          _character_id: string
          _source_creature_id?: string
          _source_kind: string
        }
        Returns: {
          caused_death: boolean
          encounter_id: string
          new_hp: number
          old_hp: number
        }[]
      }
      encounter_apply_character_heal: {
        Args: { _amount: number; _character_id: string; _source_kind: string }
        Returns: {
          encounter_id: string
          hit_max: boolean
          new_hp: number
          old_hp: number
        }[]
      }
      encounter_apply_character_resource: {
        Args: {
          _character_id: string
          _delta: number
          _resource: string
          _source_kind: string
        }
        Returns: {
          encounter_id: string
          hit_max: boolean
          hit_zero: boolean
          new_value: number
          old_value: number
        }[]
      }
      encounter_apply_damage: {
        Args: {
          _amount: number
          _creature_id: string
          _source_character_id: string
          _source_kind: string
        }
        Returns: {
          caused_kill: boolean
          encounter_id: string
          new_hp: number
          old_hp: number
          turned_aggressive: boolean
        }[]
      }
      encounter_apply_heal: {
        Args: {
          _amount: number
          _creature_id: string
          _source_character_id: string
          _source_kind: string
        }
        Returns: {
          encounter_id: string
          new_hp: number
          old_hp: number
        }[]
      }
      encounter_attribution_roster: {
        Args: { _encounter_id: string }
        Returns: {
          character_id: string
        }[]
      }
      encounter_boss_fizzle_cast: {
        Args: { _cast_event_id: string }
        Returns: boolean
      }
      encounter_boss_resolve_cast: {
        Args: { _cast_event_id: string }
        Returns: {
          amount: number
          caused_death: boolean
          character_id: string
          locked_until: string
          new_hp: number
          old_hp: number
        }[]
      }
      encounter_boss_start_cast: {
        Args: {
          _ability_key: string
          _cast_key: string
          _cast_ms: number
          _creature_id: string
          _encounter_id: string
          _node_id: string
          _payload?: Json
        }
        Returns: {
          cast_event_id: string
          expires_at: string
          skipped: boolean
          started_at: string
        }[]
      }
      encounter_death_id: {
        Args: {
          _creature_id: string
          _encounter_id: string
          _spawn_seq: number
          _tick: number
        }
        Returns: string
      }
      encounter_detach_creature: {
        Args: { _creature_id: string; _encounter_id: string }
        Returns: undefined
      }
      encounter_disengage: { Args: { _character_id: string }; Returns: number }
      encounter_end: { Args: { _encounter_id: string }; Returns: undefined }
      encounter_end_participation: {
        Args: { _character_id: string; _node_id: string }
        Returns: Json
      }
      encounter_engage: { Args: { _character_id: string }; Returns: string }
      encounter_ensure_for_character: {
        Args: { _character_id: string }
        Returns: string
      }
      encounter_ensure_for_creature: {
        Args: { _creature_id: string }
        Returns: string
      }
      encounter_for_node: { Args: { _node_id: string }; Returns: string }
      encounter_has_pending_work: {
        Args: { _encounter_id: string }
        Returns: boolean
      }
      encounter_intake: {
        Args: { _character_id: string; _creature_ids?: string[] }
        Returns: Json
      }
      encounter_live_owner_active: {
        Args: { _encounter_id: string }
        Returns: boolean
      }
      encounter_lock_key: { Args: { _encounter_id: string }; Returns: number }
      encounter_reconcile: {
        Args: { _node_id: string }
        Returns: {
          encounter_id: string
          participants_purged: number
          sessions_reset: number
          status_after: string
        }[]
      }
      encounter_resync_snapshot: {
        Args: { _character_id: string; _encounter_id: string }
        Returns: Json
      }
      encounter_snapshot_v2: {
        Args: { _claim_token: string; _encounter_id: string; _tick: number }
        Returns: Json
      }
      encounter_state_digest: {
        Args: { _encounter_id: string; _scope: Json }
        Returns: Json
      }
      encounter_stored_power_add: {
        Args: {
          _delta: number
          _encounter_id: string
          _reason?: string
          _source_id?: string
        }
        Returns: number
      }
      encounter_stored_power_consume: {
        Args: {
          _encounter_id: string
          _fixed?: number
          _mode: string
          _pct?: number
        }
        Returns: number
      }
      encounter_stored_power_set_cap: {
        Args: { _cap: number; _encounter_id: string }
        Returns: undefined
      }
      encounter_visible_to_caller: {
        Args: { _encounter_id: string }
        Returns: boolean
      }
      eng_attr_003_award_respec: { Args: { _actor: string }; Returns: Json }
      expire_king_slayer: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      expire_marketplace_listings: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      final_maintenance_sweep: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      find_character_id_by_name: { Args: { _name: string }; Returns: string }
      forge_soulring: {
        Args: { p_character_id: string; p_stats: Json }
        Returns: Json
      }
      gameplay_test_teleport_access_internal: {
        Args: { _actor: string; _character: string }
        Returns: Json
      }
      gameplay_test_teleport_internal: {
        Args: {
          _actor: string
          _character: string
          _destination: string
          _request: string
        }
        Returns: Json
      }
      gem_application_internal: {
        Args: {
          _actor: string
          _character_id: string
          _completion_id: string
          _gem_key: string
          _inventory_id: string
        }
        Returns: Json
      }
      get_app_secret: { Args: { _key: string }; Returns: string }
      get_character_name: { Args: { _character_id: string }; Returns: string }
      get_my_admin_role: { Args: Record<PropertyKey, never>; Returns: string }
      get_order_roster: {
        Args: { _class: string }
        Returns: {
          bond: number
          character_id: string
          class: string
          family_name: string
          level: number
          name: string
        }[]
      }
      get_renown_leaderboard: {
        Args: { _limit?: number }
        Returns: {
          class: string
          id: string
          level: number
          name: string
          rp_total_earned: number
        }[]
      }
      get_renown_rank: { Args: { _character_id: string }; Returns: number }
      grant_npc_gift: {
        Args: {
          _character_id: string
          _item_id: string
          _npc_id: string
          _once_per_character?: boolean
        }
        Returns: Json
      }
      grant_searched_item: {
        Args: { p_character_id: string; p_item_id: string }
        Returns: boolean
      }
      guarded_cleanup_ground_loot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_expire_king_slayer: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_expire_marketplace_listings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_expire_timed_state: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_prune_combat_audit_log: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_prune_effects_catchup_log: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_prune_encounter_access_grants: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_prune_encounter_tick_batches: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_prune_terminal_combat_actions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_return_unique_items: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guarded_sweep_stranded_encounters: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      harness_cron_snapshot: { Args: Record<PropertyKey, never>; Returns: Json }
      harness_fail_closed: { Args: { _run_id: string }; Returns: Json }
      harness_teardown: { Args: { _run_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      heal_creatures_on_wake: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      heal_party_member:
        | {
            Args: {
              _heal_amount: number
              _healer_id: string
              _target_id: string
            }
            Returns: number
          }
        | {
            Args: {
              _effective_max_hp?: number
              _heal_amount: number
              _healer_id: string
              _target_id: string
            }
            Returns: number
          }
      hidden_connection_is_open: {
        Args: {
          _destination_node_id: string
          _direction: string
          _origin_node_id: string
        }
        Returns: boolean
      }
      hidden_path_openings: { Args: { _character_id: string }; Returns: Json }
      hidden_path_search: {
        Args: { _character_id: string; _request_id: string }
        Returns: Json
      }
      idle_shutdown_check: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      inspect_character_equipment: {
        Args: { _character_id: string }
        Returns: {
          applied_gems: Json
          description: string
          durability_pct: number
          hands: number
          illustration_url: string
          is_soulbound: boolean
          item_level: number
          item_name: string
          item_type: string
          rarity: string
          slot: string
          stat_override: Json
          stats: Json
          weapon_tag: string
        }[]
      }
      is_overlord: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_party_mate: { Args: { _character_id: string }; Returns: boolean }
      is_party_member: { Args: { _party_id: string }; Returns: boolean }
      is_steward_or_overlord: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      join_encounter_engagement: {
        Args: { _character_id: string; _creature_id: string }
        Returns: string
      }
      join_order: {
        Args: { _character_id: string; _class: string }
        Returns: Json
      }
      leave_encounter_engagements: {
        Args: { _character_id: string; _creature_id?: string }
        Returns: undefined
      }
      leave_family: { Args: { _family_id: string }; Returns: Json }
      list_unique_item: {
        Args: {
          p_character_id: string
          p_inventory_id: string
          p_price: number
        }
        Returns: Json
      }
      material_sale_internal: {
        Args: {
          _actor: string
          _amount: number
          _character_id: string
          _key: string
          _request_id: string
        }
        Returns: Json
      }
      move_follower: {
        Args: { _character_id: string; _node_id: string }
        Returns: undefined
      }
      node_creature_roster: { Args: { _character_id: string }; Returns: Json }
      node_encounter_bump_version: {
        Args: { _encounter_id: string }
        Returns: number
      }
      node_pending_event_record: {
        Args: {
          _actor_character_id?: string
          _encounter_id: string
          _event_type: string
          _payload?: Json
          _target_character_id?: string
          _target_creature_id?: string
        }
        Returns: string
      }
      node_tick_claim: {
        Args: { _lease_ms?: number; _node_id: string }
        Returns: Json
      }
      node_tick_claim_without_boss_timing: {
        Args: { _lease_ms?: number; _node_id: string }
        Returns: Json
      }
      node_tick_claim_without_canary_gate: {
        Args: { _lease_ms?: number; _node_id: string }
        Returns: Json
      }
      node_tick_claim_without_character_stances: {
        Args: { _lease_ms?: number; _node_id: string }
        Returns: Json
      }
      node_tick_commit: {
        Args: {
          _candidate_tick: number
          _claim_token: string
          _encounter_id: string
          _expected_last_tick: number
          _expected_state_version: number
          _intent_ids: string[]
          _proposed: Json
        }
        Returns: Json
      }
      node_tick_commit_without_authoritative_arrival: {
        Args: {
          _candidate_tick: number
          _claim_token: string
          _encounter_id: string
          _expected_last_tick: number
          _expected_state_version: number
          _intent_ids: string[]
          _proposed: Json
        }
        Returns: Json
      }
      node_tick_commit_without_boss_timing: {
        Args: {
          _candidate_tick: number
          _claim_token: string
          _encounter_id: string
          _expected_last_tick: number
          _expected_state_version: number
          _intent_ids: string[]
          _proposed: Json
        }
        Returns: Json
      }
      node_tick_commit_without_bounded_failure: {
        Args: {
          _candidate_tick: number
          _claim_token: string
          _encounter_id: string
          _expected_last_tick: number
          _expected_state_version: number
          _intent_ids: string[]
          _proposed: Json
        }
        Returns: Json
      }
      node_tick_commit_without_character_stances: {
        Args: {
          _candidate_tick: number
          _claim_token: string
          _encounter_id: string
          _expected_last_tick: number
          _expected_state_version: number
          _intent_ids: string[]
          _proposed: Json
        }
        Returns: Json
      }
      owns_character: { Args: { _character_id: string }; Returns: boolean }
      party_can_view: { Args: { _party_id: string }; Returns: boolean }
      party_combat_mutation_blocked: {
        Args: { _extra_character_id?: string; _party_id: string }
        Returns: boolean
      }
      party_mutate: {
        Args: {
          _actor_character_id: string
          _membership_id: string
          _operation: string
          _party_id: string
          _request_id: string
          _target_character_id: string
        }
        Returns: Json
      }
      party_operation_finish: {
        Args: { _request_id: string; _result: Json }
        Returns: Json
      }
      party_state: { Args: { _character_id: string }; Returns: Json }
      pickup_ground_loot: {
        Args: { p_character_id: string; p_loot_id: string }
        Returns: boolean
      }
      player_world_nodes: { Args: Record<PropertyKey, never>; Returns: Json }
      progression_apply_f_internal: {
        Args: {
          _actor: string
          _character: string
          _expected_version: number
          _normalized: Json
          _operation: string
          _request: string
          _stat: string
        }
        Returns: Json
      }
      progression_apply_permanent_delta_internal: {
        Args: {
          _character: string
          _deltas: Json
          _event: string
          _expected_version: number
          _metadata?: Json
          _source: string
        }
        Returns: Json
      }
      progression_apply_xp_internal: {
        Args: {
          _character: string
          _event: string
          _metadata?: Json
          _offered: number
          _source: string
        }
        Returns: Json
      }
      progression_class_config_internal: {
        Args: { _class: string; _classless: boolean }
        Returns: Json
      }
      progression_command: {
        Args: {
          _actor: string
          _allocations?: Json
          _character: string
          _expected_version: number
          _operation: string
          _request: string
          _stat?: string
          _target_class?: string
        }
        Returns: Json
      }
      progression_command_projection: {
        Args: { _character: string }
        Returns: Json
      }
      progression_command_projection_internal: {
        Args: { _character: string }
        Returns: Json
      }
      progression_renown_draw_internal: {
        Args: {
          _character: string
          _rank: number
          _request: string
          _stat: string
          _version: number
        }
        Returns: Json
      }
      progression_snapshot_internal: {
        Args: { _character: string }
        Returns: Json
      }
      progression_validate_fresh_internal: {
        Args: {
          _character: string
          _expected_version: number
          _operation: string
        }
        Returns: Json
      }
      prune_combat_audit_log: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      prune_cron_history: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      prune_effects_catchup_log: { Args: { _keep?: number }; Returns: number }
      prune_encounter_access_grants: {
        Args: { _limit?: number }
        Returns: number
      }
      prune_encounter_tick_batches: {
        Args: { _limit?: number; _older_than_seconds?: number }
        Returns: number
      }
      prune_ended_encounters: {
        Args: { _limit?: number; _older_than_seconds?: number }
        Returns: number
      }
      prune_terminal_combat_actions: {
        Args: { _limit?: number; _older_than_seconds?: number }
        Returns: number
      }
      purge_creature_engagements: {
        Args: { _creature_id: string }
        Returns: undefined
      }
      record_effects_catchup_result: {
        Args: {
          _deaths?: number
          _dispatch_id: string
          _duration_ms?: number
          _effects?: number
          _encounter_id: string
          _outcome: string
          _reason?: string
          _ticks?: number
        }
        Returns: string
      }
      record_world_state: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      redact_transport_text: { Args: { _text: string }; Returns: string }
      regen_creature_hp: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      release_encounter_tick: {
        Args: {
          _claim_token: string
          _encounter_id: string
          _reason?: string
          _tick: number
        }
        Returns: Json
      }
      renew_encounter_tick_lease: {
        Args: {
          _claim_token: string
          _encounter_id: string
          _extend_ms: number
          _resolver_id: string
          _tick: number
        }
        Returns: Json
      }
      request_family_membership: { Args: { _display: string }; Returns: Json }
      resolve_family_request: {
        Args: { _approve: boolean; _request_id: string }
        Returns: Json
      }
      respawn_creatures: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      return_unique_items: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      revoke_family_membership: {
        Args: { _family_id: string; _user_id: string }
        Returns: Json
      }
      schedule_effects_catchup: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      schedule_tick_creatures: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sell_item: {
        Args: { p_character_id: string; p_inventory_id: string }
        Returns: number
      }
      set_ability_loadout: {
        Args: { _ability_id: string; _character_id: string; _role_id: string }
        Returns: undefined
      }
      set_assignment_default: {
        Args: { _assignment_id: string }
        Returns: undefined
      }
      set_character_combat_trace: {
        Args: { _character_id: string; _enabled: boolean }
        Returns: undefined
      }
      set_party_tank: {
        Args: { _party_id: string; _tank_character_id: string }
        Returns: Json
      }
      settle_out_of_combat_resources: { Args: { _now?: string }; Returns: Json }
      settle_out_of_combat_resources_without_character_stances: {
        Args: { _now?: string }
        Returns: Json
      }
      shutdown_world: { Args: Record<PropertyKey, never>; Returns: undefined }
      sim_note_progress: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sim_note_resume: { Args: Record<PropertyKey, never>; Returns: undefined }
      sim_note_suspend: { Args: Record<PropertyKey, never>; Returns: undefined }
      simulation_pause_boundary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      status_config_problems: {
        Args: Record<PropertyKey, never>
        Returns: {
          ability_key: string
          code: string
          detail: string
          status_key: string
        }[]
      }
      stonebinder_commit_fuse: {
        Args: {
          p_ascended_item_id: string
          p_character_id: string
          p_durability: number
          p_source_inv_a: string
          p_source_inv_b: string
        }
        Returns: string
      }
      submit_combat_action: {
        Args: {
          _ability_key: string
          _character_id: string
          _client_seq?: number
          _id: string
          _target_character_id?: string
          _target_creature_id?: string
        }
        Returns: {
          ability_key: string
          character_id: string
          client_seq: number
          consumed_tick: number | null
          created_at: string
          eligible_after_ms: number | null
          encounter_id: string
          id: string
          node_id: string
          reject_reason: string | null
          status: string
          submitted_at: string
          target_character_id: string | null
          target_creature_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "combat_actions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      sweep_stranded_encounters: {
        Args: { _idle_seconds?: number; _limit?: number }
        Returns: {
          closed: boolean
          encounter_id: string
        }[]
      }
      switch_order: {
        Args: { _character_id: string; _class: string }
        Returns: Json
      }
      sync_character_resources: {
        Args: { p_character_id: string }
        Returns: Json
      }
      tick_creatures: { Args: Record<PropertyKey, never>; Returns: undefined }
      train_renown_stat: {
        Args: { _character_id: string; _stat: string }
        Returns: Json
      }
      try_acquire_unique_item: {
        Args: { p_character_id: string; p_item_id: string }
        Returns: boolean
      }
      unschedule_effects_catchup: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      unschedule_tick_creatures: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_party_member_hp: {
        Args: { _character_id: string; _new_hp: number }
        Returns: undefined
      }
      user_can_see_encounter: {
        Args: { _encounter_id: string }
        Returns: boolean
      }
      user_has_character: { Args: Record<PropertyKey, never>; Returns: boolean }
      user_has_character_at_node: {
        Args: { _node_id: string }
        Returns: boolean
      }
      validate_ability_calc: {
        Args: { _calc: Json; _depth?: number; _label: string }
        Returns: string
      }
      wake_world: { Args: Record<PropertyKey, never>; Returns: Json }
      waymark_live_session: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      world_is_awake: { Args: Record<PropertyKey, never>; Returns: boolean }
      world_state_is_awake: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      world_watchdog: { Args: Record<PropertyKey, never>; Returns: undefined }
    }
    Enums: {
      app_role: "player" | "steward" | "overlord"
      area_type:
        | "forest"
        | "town"
        | "cave"
        | "ruins"
        | "plains"
        | "mountain"
        | "swamp"
        | "desert"
        | "coast"
        | "dungeon"
        | "other"
      character_gender: "male" | "female"
      character_race:
        | "human"
        | "elf"
        | "dwarf"
        | "halfling"
        | "edain"
        | "half_elf"
      creature_rarity: "regular" | "rare" | "boss"
      item_rarity: "common" | "uncommon" | "unique" | "soulforged"
      item_slot:
        | "head"
        | "chest"
        | "gloves"
        | "pants"
        | "ring"
        | "ring_2"
        | "trinket"
        | "main_hand"
        | "off_hand"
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
      app_role: ["player", "steward", "overlord"],
      area_type: [
        "forest",
        "town",
        "cave",
        "ruins",
        "plains",
        "mountain",
        "swamp",
        "desert",
        "coast",
        "dungeon",
        "other",
      ],
      character_gender: ["male", "female"],
      character_race: [
        "human",
        "elf",
        "dwarf",
        "halfling",
        "edain",
        "half_elf",
      ],
      creature_rarity: ["regular", "rare", "boss"],
      item_rarity: ["common", "uncommon", "unique", "soulforged"],
      item_slot: [
        "head",
        "chest",
        "gloves",
        "pants",
        "ring",
        "ring_2",
        "trinket",
        "main_hand",
        "off_hand",
      ],
    },
  },
} as const
