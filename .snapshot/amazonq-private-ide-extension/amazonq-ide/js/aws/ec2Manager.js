const AWS = require('aws-sdk');

class EC2Manager {
    constructor() {
        this.ec2 = new AWS.EC2({ region: process.env.AWS_REGION || 'us-east-1' });
    }

    async listInstances() {
        try {
            const result = await this.ec2.describeInstances().promise();
            const instances = [];
            result.Reservations.forEach(reservation => {
                reservation.Instances.forEach(instance => {
                    instances.push({
                        id: instance.InstanceId,
                        type: instance.InstanceType,
                        state: instance.State.Name,
                        publicIp: instance.PublicIpAddress,
                        privateIp: instance.PrivateIpAddress,
                        launchTime: instance.LaunchTime
                    });
                });
            });
            return { success: true, instances };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async startInstance(instanceId) {
        try {
            await this.ec2.startInstances({ InstanceIds: [instanceId] }).promise();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async stopInstance(instanceId) {
        try {
            await this.ec2.stopInstances({ InstanceIds: [instanceId] }).promise();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async terminateInstance(instanceId) {
        try {
            await this.ec2.terminateInstances({ InstanceIds: [instanceId] }).promise();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

module.exports = EC2Manager;
