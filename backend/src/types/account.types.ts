import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { TokenService } from '../services/token.service';

export interface AccountServiceDeps {
  users: UserRepository;
  roles: RoleRepository;
  tokens: TokenService;
}
