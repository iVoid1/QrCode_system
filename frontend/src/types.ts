// types.ts
export interface Invitation {
    id: number;
    unique_code: string;
    is_sent: boolean;
    is_used: boolean;
}

export interface VerifyResponse {
    status: 'success' | 'warning' | 'error';
    msg: string;
}