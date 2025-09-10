import { IsNumber, IsOptional, IsString } from "class-validator";

export class CreateTicketDto {


    @IsOptional()
    @IsString()
    descripcion?: string;

    @IsOptional()
    @IsString()
    motivo?: string;

    @IsOptional()
    @IsNumber()
    estado?: number;

    @IsString()
    usuario_id: string;
}
