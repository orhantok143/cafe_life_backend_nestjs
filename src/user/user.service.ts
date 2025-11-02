import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createUser(dto: CreateUserDto): Promise<User> {
    const userExists = await this.userRepository.findOneBy({
      email: dto.email,
    });
    if (userExists) {
      throw new HttpException('Bu kullanıcı zaten var.', HttpStatus.CONFLICT);
    }
    const username = dto.email.split('@')[0];

    // Şifreyi hash et
    const hashPassword = await bcrypt.hash(dto.password, 10); // 10 salt rounds önerilir
    // Yeni user oluştur
    const user = this.userRepository.create({
      ...dto,
      username,
      password: hashPassword,
      folowerId: [],
      folowingId: [],
      favorites: [],
    });

    // Kaydet ve döndür
    return await this.userRepository.save(user);
  }

  async findAllUser(): Promise<User[]> {
    const users = await this.userRepository.find({
      relations: ['businesses', 'orders', 'bills', 'expenses', 'currents'],
    });

    if (!users || users.length === 0) {
      throw new HttpException('Users not found', HttpStatus.NOT_FOUND);
    }
    return users;
  }

  async findUserAdmin(req:any): Promise<User> {    
    const {userId} = req.user
    const user = await this.userRepository.findOne({
      where: { userId },
      relations: ['businesses', 'orders'],
    });
    if (!user) {
      throw new NotFoundException('Kullanıcı bulunmadı');
    }
    return user;
  }

  async findUser(userId: string): Promise<User> {
      const user = await this.userRepository.findOne({
      where: { userId },
      relations: ['businesses', 'orders'],
    });
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findUser(id); // findUser zaten hata fırlatır
    Object.assign(user, dto);

    return await this.userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.userRepository.delete(id);
    if (result.affected === 0) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
  }

  async findByEmail(identifier:string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: [
        { email: identifier },
        { username: identifier },
        { phoneNumber: identifier },
      ],
      relations:["businesses"]
    });
    if (!user) {
      throw new NotFoundException('Böyle bir kullanıcı yok.');
    }

    return user;
  }

  async followUser(myId: string, targetId: string): Promise<void> {
    if (myId === targetId)
      throw new BadRequestException('Kendini takip edemezsin');

    const me = await this.userRepository.findOne({ where: { userId: myId } });
    const target = await this.userRepository.findOne({
      where: { userId: targetId },
    });
    if (!me || !target) throw new NotFoundException('Kullanıcı bulunamadı');

    if (me.folowingId.includes(targetId))
      throw new ConflictException('Zaten takip ediyorsun');

    me.folowingId.push(targetId);
    target.folowerId.push(myId);

    await this.userRepository.save([me, target]);
  }

  async unfollowUser(myId: string, targetId: string): Promise<void> {
    const me = await this.userRepository.findOne({ where: { userId: myId } });
    const target = await this.userRepository.findOne({
      where: { userId: targetId },
    });
    if (!me || !target) throw new NotFoundException('Kullanıcı bulunamadı');

    if (!me.folowingId.includes(targetId))
      throw new ConflictException('Bu kullanıcıyı zaten takip etmiyorsun');

    me.folowingId = me.folowingId.filter((id) => id !== targetId);
    target.folowerId = target.folowerId.filter((id) => id !== myId);

    await this.userRepository.save([me, target]);
  }

  async getFollowers(userId: string): Promise<User[]> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Takipçileri bulmak için User tablosunda sorgu yap
    return await this.userRepository.find({
      where: { userId: In(user.folowerId) },
    });
  }

  async removeFollower(myId: string, followerId: string): Promise<void> {
    const me = await this.userRepository.findOne({ where: { userId: myId } });
    const follower = await this.userRepository.findOne({
      where: { userId: followerId },
    });
    if (!me || !follower) throw new NotFoundException('Kullanıcı bulunamadı');

    if (!me.folowerId.includes(followerId))
      throw new ConflictException('Bu kişi seni takip etmiyor');

    me.folowerId = me.folowerId.filter((id) => id !== followerId);
    follower.folowingId = follower.folowingId.filter((id) => id !== myId);

    await this.userRepository.save([me, follower]);
  }

  async unfollowUserById(userId: string, followingId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Eğer takip etmiyorsa hata fırlat
    if (!user.folowingId.includes(followingId)) {
      throw new HttpException('Not following this user', HttpStatus.CONFLICT);
    }

    // Takip edilen ID'sini kaldır
    user.folowingId = user.folowingId.filter((id) => id !== followingId);

    return await this.userRepository.save(user);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Takip edilenleri bulmak için User tablosunda sorgu yap
    return await this.userRepository.find({
      where: { userId: In(user.folowingId) },
    });
  }

  async getUserByUsername(username: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { username } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async addFavorite(userId: string, favoriteId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Eğer zaten favorilerde varsa hata fırlat
    if (user.favorites && user.favorites.includes(favoriteId)) {
      throw new HttpException('Already in favorites', HttpStatus.CONFLICT);
    }

    // Favori ID'sini ekle
    user.favorites = user.favorites || [];
    user.favorites.push(favoriteId);

    return await this.userRepository.save(user);
  }

  async removeFavorite(userId: string, favoriteId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Eğer favorilerde değilse hata fırlat
    if (!user.favorites || !user.favorites.includes(favoriteId)) {
      throw new HttpException('Not in favorites', HttpStatus.CONFLICT);
    }

    // Favori ID'sini kaldır
    user.favorites = user.favorites.filter((id) => id !== favoriteId);

    return await this.userRepository.save(user);
  }

  async getFavorites(userId: string): Promise<string[]> {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    // Favorileri döndür
    return user.favorites || [];
  }
}
