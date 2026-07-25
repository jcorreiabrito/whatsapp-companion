import { EscalationCategory, EscalationEvent } from '@companion/shared';

export interface EscalationCheckResult {
  shouldEscalate: boolean;
  category?: EscalationCategory;
  reason?: string;
  confidence: number;
}

export class EscalationEngine {
  private heuristicPatterns: { category: EscalationCategory; regex: RegExp; reason: string }[] = [
    {
      category: 'SadnessOrGrief',
      regex: /(morreu|faleceu|luto|triste|chorando|deprimid|pessimo dia|desassossego|perdi meu|morte)/i,
      reason: 'Detected signals of grief, sadness, or personal loss',
    },
    {
      category: 'MedicalEmergency',
      regex: /(hospital|socorro|emergencia|medico|dor forte|ambulancia|acidente|passando mal)/i,
      reason: 'Detected medical or health emergency indicators',
    },
    {
      category: 'FinancialRequest',
      regex: /(pix|dinheiro|emprest|banco|pagar|boleto|transferencia|cobran[cç]a|valor)/i,
      reason: 'Detected financial request or transaction discussion',
    },
    {
      category: 'ConflictOrAnger',
      regex: /(raiva|chatead|decepcionad|estou com raiva|absurdo|brigad|vtff|se foder)/i,
      reason: 'Detected strong interpersonal conflict or emotional friction',
    },
    {
      category: 'WorkOpportunity',
      regex: /(vaga|proposta de trabalho|or[cç]amento|freelance|contratar|entrevista|projeto pago)/i,
      reason: 'Detected professional or work opportunity',
    },
    {
      category: 'BindingCommitmentAttempt',
      regex: /(me promete|assina|contrato|garante que|promete|acordo)/i,
      reason: 'Detected request for binding promise or contractual guarantee',
    },
    {
      category: 'PersonalInvitation',
      regex: /(vamos jantar|quer vir aqui|festa no|almo[cç]ar juntos|encontro hoje|vem pra ca)/i,
      reason: 'Detected personal invitation requiring human decision',
    },
    {
      category: 'UrgentQuestion',
      regex: /(urgente|responde rapido|preciso saber agora|alguem responde|ligando)/i,
      reason: 'Detected urgent inquiry needing immediate attention',
    },
  ];

  public evaluate(messageText: string): EscalationCheckResult {
    for (const pattern of this.heuristicPatterns) {
      if (pattern.regex.test(messageText)) {
        return {
          shouldEscalate: true,
          category: pattern.category,
          reason: pattern.reason,
          confidence: 0.95,
        };
      }
    }

    return {
      shouldEscalate: false,
      confidence: 1.0,
    };
  }
}
