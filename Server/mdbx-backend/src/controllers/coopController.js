const Coop = require('../models/coop');
const CoopMember = require('../models/coopMember');
const db = require('../db');

class CoopController {
  static async createCoop(req, res) {
    try {
      const coopData = req.body;

      if (!coopData.coop_id || !coopData.coop_name) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const coop = await Coop.create(coopData);

      res.status(201).json({ success: true, data: coop });
    } catch (error) {
      console.error('Create coop error:', error);
      res.status(500).json({ error: 'Failed to create coop' });
    }
  }

  static async getCoop(req, res) {
    try {
      const { id } = req.params;
      const coop = await Coop.findById(id);

      if (!coop) {
        return res.status(404).json({ error: 'Coop not found' });
      }

      res.json({ success: true, data: coop });
    } catch (error) {
      console.error('Get coop error:', error);
      res.status(500).json({ error: 'Failed to fetch coop' });
    }
  }

  static async updateCoop(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const coop = await Coop.update(id, updateData);

      res.json({ success: true, data: coop });
    } catch (error) {
      console.error('Update coop error:', error);
      res.status(500).json({ error: 'Failed to update coop' });
    }
  }

  static async deleteCoop(req, res) {
    try {
      const { id } = req.params;
      await Coop.delete(id);

      res.json({ success: true, message: 'Coop deleted successfully' });
    } catch (error) {
      console.error('Delete coop error:', error);
      res.status(500).json({ error: 'Failed to delete coop' });
    }
  }

  static async getAllCoops(req, res) {
    try {
      const { limit = 100, offset = 0 } = req.query;
      const coops = await Coop.getAll(parseInt(limit), parseInt(offset));

      res.json({ success: true, data: coops });
    } catch (error) {
      console.error('Get all coops error:', error);
      res.status(500).json({ error: 'Failed to fetch coops' });
    }
  }

  // Coop Members
  static async addCoopMember(req, res) {
    try {
      const memberData = req.body;

      if (!memberData.coop_id || !memberData.member_name) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Additional validation: ensure coop exists and is active
      const coop = await Coop.findById(memberData.coop_id);
      if (!coop) {
        return res.status(404).json({ error: 'Coop not found' });
      }

      // Set default values for optional fields if not provided
      const memberDataWithDefaults = {
        ...memberData,
        membership_serial: memberData.membership_serial || null,
        membership_officialid: memberData.membership_officialid || null,
        member_phoneno: memberData.member_phoneno || '',
        subscription_ytd: memberData.subscription_ytd || 0,
        coop_loan_collected: memberData.coop_loan_collected || 0,
        coop_loan_repayment: memberData.coop_loan_repayment || 0,
        coop_loan_repaid: memberData.coop_loan_repaid || 0,
        coop_investment: memberData.coop_investment || 0,
        coop_investment_yield: memberData.coop_investment_yield || 0,
        coop_investment_payback: memberData.coop_investment_payback || 0,
        date_loan_disbursed: memberData.date_loan_disbursed || null,
        date_loan_matures: memberData.date_loan_matures || null,
        loan_repayment_frequency: memberData.loan_repayment_frequency || '',
        date_investment_begins: memberData.date_investment_begins || null,
        date_investment_matures: memberData.date_investment_matures || null,
        investment_repayment_frequency: memberData.investment_repayment_frequency || ''
      };

      const member = await CoopMember.create(memberDataWithDefaults);

      res.status(201).json({ success: true, data: member });
    } catch (error) {
      console.error('Add coop member error:', error);
      res.status(500).json({ error: 'Failed to add coop member' });
    }
  }

  static async getCoopMembers(req, res) {
    try {
      const { coopId } = req.params;
      const members = await CoopMember.findByCoopId(coopId);

      res.json({ success: true, data: members });
    } catch (error) {
      console.error('Get coop members error:', error);
      res.status(500).json({ error: 'Failed to fetch coop members' });
    }
  }

  static async updateCoopMember(req, res) {
    try {
      const { coopId } = req.params;
      const updateData = req.body;

      const member = await CoopMember.update(coopId, updateData);

      res.json({ success: true, data: member });
    } catch (error) {
      console.error('Update coop member error:', error);
      res.status(500).json({ error: 'Failed to update coop member' });
    }
  }

  // NEW: Get ESUSU coops (public or filtered)
  static async getEsusuCoops(req, res) {
    try {
      const { limit = 50, offset = 0 } = req.query;

      // Fetch coops where type indicates ESUSU (adjust based on your type system)
      const [rows] = await db.query(
        'SELECT * FROM coop WHERE type = ? LIMIT ? OFFSET ?',
        ['esusu', parseInt(limit), parseInt(offset)]
      );

      res.json({ success: true, data: rows });
    } catch (error) {
      console.error('Get ESUSU coops error:', error);
      res.status(500).json({ error: 'Failed to fetch ESUSU coops' });
    }
  }

  // NEW: Get user's current coop memberships
  static async getUserCoops(req, res) {
    try {
      const { userId } = req.params;

      // Find coop memberships for this user
      const [rows] = await db.query(
        `SELECT cm.*, c.coop_name, c.type
         FROM coop_members cm
         JOIN coop c ON cm.coop_id = c.coop_id
         WHERE cm.coop_mdbx_subscriber_id = ?`,
        [userId]
      );

      res.json({ success: true, data: rows });
    } catch (error) {
      console.error('Get user coops error:', error);
      res.status(500).json({ error: 'Failed to fetch user coops' });
    }
  }

  // NEW: Get ESUSU rotation state
  static async getEsusuRotation(req, res) {
    try {
      const { coopId } = req.params;

      // Verify coop exists and is ESUSU type
      const [coopRows] = await db.query(
        'SELECT * FROM coop WHERE coop_id = ? AND type = ?',
        [coopId, 'esusu']
      );

      if (coopRows.length === 0) {
        return res.status(404).json({ error: 'ESUSU coop not found' });
      }

      const coop = coopRows[0];

      // Get members ordered by join date
      const [memberRows] = await db.query(
        `SELECT cm.*,
                DATE_FORMAT(cm.date_joined, '%Y-%m-%d %H:%i:%s') as date_joined
         FROM coop_members cm
         WHERE cm.coop_id = ?
         ORDER BY cm.date_joined`,
        [coopId]
      );

      const members = memberRows;

      // Get total contributions and count for this coop
      const [contributionRows] = await db.query(
        `SELECT
            SUM(amount) as total_contributed,
            COUNT(*) as contribution_count
         FROM contributions
         WHERE coop_id = ? AND type = 'ESUSU'`,
        [coopId]
      );

      const totalContributed = contributionRows[0].total_contributed || 0;
      const contributionCount = contributionRows[0].contribution_count || 0;

      const memberCount = members.length;
      const contributionAmount = parseFloat(coop.contribution_amount) || 0;

      // Calculate pot amount per cycle
      const potAmount = contributionAmount * memberCount;

      // Calculate completed cycles and next recipient index
      let completedCycles = 0;
      let nextRecipientIndex = 0;

      if (memberCount > 0 && contributionAmount > 0) {
        // Each cycle requires memberCount contributions (one from each member)
        completedCycles = Math.floor(contributionCount / memberCount);
        nextRecipientIndex = contributionCount % memberCount;
      }

      // Determine next recipient
      let nextRecipient = null;
      if (members.length > 0) {
        nextRecipient = members[nextRecipientIndex];
      }

      // Calculate current cycle progress
      const progressInCycle = memberCount > 0 ? (contributionCount % memberCount) : 0;

      res.json({
        success: true,
        data: {
          coop: {
            id: coop.coop_id,
            name: coop.coop_name,
            contribution_amount: coop.contribution_amount,
            start_date: coop.start_date,
            type: coop.type
          },
          members: members.map(member => ({
            id: member.coop_mdbx_subscriber_id,
            member_name: member.member_name,
            member_phoneno: member.member_phoneno,
            date_joined: member.date_joined
          })),
          stats: {
            member_count: memberCount,
            contribution_amount: contributionAmount,
            pot_amount: potAmount,
            total_contributed: totalContributed,
            contribution_count: contributionCount,
            completed_cycles: completedCycles,
            progress_in_cycle: progressInCycle,
            next_recipient_index: nextRecipientIndex,
            next_recipient: nextRecipient ? {
              member_name: nextRecipient.member_name,
              member_phoneno: nextRecipient.member_phoneno,
              date_joined: nextRecipient.date_joined
            } : null
          }
        }
      });
    } catch (error) {
      console.error('Get ESUSU rotation error:', error);
      res.status(500).json({ error: 'Failed to fetch ESUSU rotation state' });
    }
  }
}

module.exports = CoopController;