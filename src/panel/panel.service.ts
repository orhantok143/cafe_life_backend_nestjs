import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePanelDto } from './dto/create-panel.dto';
import { UpdatePanelDto } from './dto/update-panel.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Panel } from './entities/panel.entity';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { generatePanelCode } from 'src/common/services/code.generate';

@Injectable()
export class PanelService {
  constructor(
    @InjectRepository(Panel)
    private readonly panelRepository: Repository<Panel>,
    private readonly businessService: BusinessService,
  ) {}

  private async generateUniquePanelCode(): Promise<string> {
    let code: string;
    let isUsed = true;

    code = generatePanelCode(); // 6 haneli random kod
    while (isUsed) {
      const existing = await this.panelRepository.findOne({ where: { code } });
      isUsed = !!existing;
    }

    return code;
  }

  async createPanel(
    businessId: string,
    createPanelDto: CreatePanelDto,
  ): Promise<Panel> {
    const { label } = createPanelDto;
    const newPanel = new Panel();
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    newPanel.label = label
    newPanel.code = await this.generateUniquePanelCode();
    newPanel.business = business;
    newPanel.businessId = businessId;
    
    return await this.panelRepository.save(newPanel);
  }

  async findAllPanel(businessId: string): Promise<Panel[]> {


    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    return await this.panelRepository.find({ relations: ['business'] });
  }

  async findOnePanel(params: {
    businessId: string;
    panelId: string;
  }): Promise<Panel> {
    const { businessId, panelId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    const panel = await this.panelRepository.findOne({
      where: { panelId },
      relations: ['business'],
    });
    if (!panel) {
      throw new NotFoundException('Panel bulunmadı');
    }
    return panel;
  }

  async updatePanel(
    params: { businessId: string; panelId: string },
    updatePanelDto: UpdatePanelDto,
  ): Promise<Panel> {
    const { businessId, panelId } = params;
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }
    const panel = await this.panelRepository.findOne({ where: { panelId } });

    if (!panel) {
      throw new NotFoundException('Panel bulunmadı');
    }

    Object.assign(panel, updatePanelDto);

    return await this.panelRepository.save(panel);
  }

  async removePanel(params: {
    businessId: string;
    panelId: string;
  }): Promise<Panel> {
    const { businessId, panelId } = params;
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }
    const panel = await this.panelRepository.findOne({ where: { panelId } });

    if (!panel) {
      throw new NotFoundException('Panel bulunmadı');
    }

    await this.panelRepository.delete(panelId);
    return panel;
  }
}
