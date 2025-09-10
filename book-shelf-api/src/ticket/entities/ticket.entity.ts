import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, RelationId } from "typeorm";
import { User } from 'src/auth/entities/user.entity'; // Ajusta el path

@Entity('ticket')
export class Ticket {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ nullable: true })
    descripcion: string;

    @Column('timestamp',
        {
            default: () => 'CURRENT_TIMESTAMP'
        }
    )
    fecha_creacion: string;


    @Column({ nullable: true })
    Motivo: string;

    @ManyToOne(() => User, (user) => user.tickets, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'usuario_id' }) // Nombre explícito en la DB
    usuario: User;
    
    @Column({ nullable: true })
    estado: number

    @RelationId((ticket: Ticket) => ticket.usuario)
    usuario_id: string;

}
